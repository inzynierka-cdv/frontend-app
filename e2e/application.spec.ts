import { expect, test, type Locator, type Page } from "@playwright/test";
import { criterionSource } from "../src/lib/application/criteria";
import { definitionFor } from "../src/lib/application/match";
import { newDraft } from "../src/lib/application/draft";
import { draftKey } from "../src/lib/application/storage";
import { fieldError } from "../src/lib/application/validate";
import mockCalls from "../src/lib/mocks/calls.json";
import type { ApplicationField } from "../src/lib/schemas/application";
import { mockBackend } from "./demo-backend";
import { expectArrowOver, expectOnScreenAndOnTop, tooltipOf, watchHidden, moveFromTriggerOntoTooltip } from "./tooltip";

const smartTitle = "Ścieżka SMART – projekty B+R przedsiębiorców";

function steps(page: Page) {
  return page.getByRole("navigation", { name: "Kroki wniosku" });
}

function step(page: Page, title: string) {
  return steps(page).getByRole("link", { name: new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) });
}

async function progress(page: Page) {
  const text = await page.getByTestId("application-progress").innerText();
  const match = /(\d+) z (\d+) pól/.exec(text);
  return { filled: Number(match?.[1]), total: Number(match?.[2]) };
}

function sampleValue(field: ApplicationField): string {
  if (field.type === "date") return /end|koniec|zakon/i.test(field.id) ? "2027-12-31" : "2027-03-01";
  if (field.type === "number") return "100";
  if (field.type === "select") return field.options?.[0]?.value ?? "";
  if (field.type === "yesno") return "NO";
  if (field.limit?.unit === "words") return Array.from({ length: field.limit.min ?? 1 }, () => "słowo").join(" ");
  return "Treść";
}

function completeSmartDraft() {
  return completeDraft("demo-smart");
}

function completeDraft(callId: string) {
  const call = mockCalls.data.find((c) => c.id === callId)!;
  const definition = definitionFor(call);
  const draft = newDraft(call.id, definition, { title: call.title, institution: call.institution, deadline: call.closesAt ?? call.deadline, url: call.url }, new Date());
  for (const field of definition.sections.flatMap((s) => s.fields)) {
    if (field.type !== "document") draft.answers[field.id] = sampleValue(field);
  }
  for (const field of definition.sections.flatMap((s) => s.fields)) {
    if (fieldError(field, draft.answers)) throw new Error(`Pole ${field.id} nie przechodzi walidacji`);
  }
  return draft;
}

async function seedDraft(page: Page, draft: object & { callId: string }) {
  await page.addInitScript(
    ([key, value]) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, value);
    },
    [draftKey("demo-user", draft.callId), JSON.stringify(draft)] as const,
  );
}

async function openSmart(page: Page) {
  await page.goto("/calls/demo-smart/apply");
  await expect(page.getByRole("heading", { level: 1, name: `Wniosek: ${smartTitle}` })).toBeVisible();
}

test.describe("wniosek", () => {
  test.beforeEach(async ({ page }) => {
    await mockBackend(page);
  });

  test("wejście z listy naborów otwiera wniosek", async ({ page }) => {
    await page.goto("/calls");
    const card = page.getByTestId("call-card").filter({ hasText: smartTitle });
    await card.getByRole("link", { name: "Złóż wniosek" }).click();
    await expect(page).toHaveURL(/\/calls\/demo-smart\/apply$/);
    await expect(page.getByRole("heading", { level: 1, name: `Wniosek: ${smartTitle}` })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Informacje o projekcie" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Dalej" })).toBeVisible();
  });

  test("wejście ze strony naboru", async ({ page }) => {
    await page.goto("/calls/demo-eic-accelerator");
    await page.getByRole("link", { name: "Złóż wniosek" }).click();
    await expect(page.getByRole("heading", { level: 1, name: /Wniosek: EIC Accelerator/ })).toBeVisible();
  });

  test("wejście z shortlisty", async ({ page }) => {
    await page.goto("/calls");
    const card = page.getByTestId("call-card").filter({ hasText: "PhotonQBoost" });
    await card.getByRole("button", { name: "Oznacz gwiazdką" }).click();
    await expect(card.getByRole("button", { name: "Usuń gwiazdkę" })).toBeVisible();
    await page.getByRole("navigation").getByRole("link", { name: "Shortlista", exact: true }).click();
    await expect(page.getByRole("button", { name: "Zapisane (1)" })).toBeVisible();
    await page.getByTestId("call-card").filter({ visible: true }).getByRole("link", { name: "Złóż wniosek" }).click();
    await expect(page.getByRole("heading", { level: 1, name: /Wniosek: PhotonQBoost/ })).toBeVisible();
  });

  test("plakietka z preferencji: edycja, przywrócenie i znowu edycja", async ({ page }) => {
    await openSmart(page);
    const field = page.getByTestId("field-shortDescription");
    const input = field.getByRole("textbox", { name: "Krótki opis projektu" });
    const original = await input.inputValue();
    expect(original).toContain("linii pakującej");
    await expect(field.getByText("Z preferencji", { exact: true })).toBeVisible();

    await input.fill(`${original} Dopisek.`);
    await expect(field.getByText("Zmienione", { exact: true })).toBeVisible();
    await expect(field.getByText("Z preferencji", { exact: true })).toHaveCount(0);

    await field.getByRole("button", { name: "Przywróć z preferencji" }).click();
    await expect(input).toHaveValue(original);
    await expect(field.getByText("Z preferencji", { exact: true })).toBeVisible();

    await input.fill("Inny opis");
    await expect(field.getByText("Zmienione", { exact: true })).toBeVisible();
  });

  test("licznik pokazuje przekroczony limit także na liście kroków", async ({ page }) => {
    await openSmart(page);
    const field = page.getByTestId("field-shortDescription");
    await field.getByRole("textbox").fill("x".repeat(4001));
    await expect(field.getByText("4 001 / 4 000 znaków")).toBeVisible();
    await expect(field.getByText("Za długie o 1 znak")).toBeVisible();
    await expect(step(page, "Informacje o projekcie")).toContainText("przekroczony limit w 1 polu");

    await field.getByRole("textbox").fill("x".repeat(4000));
    await expect(step(page, "Informacje o projekcie")).not.toContainText("przekroczony limit");
  });

  test("postęp i lista kroków zmieniają się razem", async ({ page }) => {
    await openSmart(page);
    await page.getByLabel("Tytuł projektu").fill("Moduł predykcji awarii");
    await expect(step(page, "Informacje o projekcie")).toContainText("brak: data zakończenia");
    const before = await progress(page);

    await page.getByLabel("Data zakończenia").fill("2027-12-31");
    await expect(step(page, "Informacje o projekcie")).toContainText("gotowe");
    await expect.poll(() => progress(page)).toEqual({ filled: before.filled + 1, total: before.total });

    await page.getByLabel("Data zakończenia").fill("");
    await expect(step(page, "Informacje o projekcie")).toContainText("brak: data zakończenia");
    await expect.poll(() => progress(page)).toEqual(before);
  });

  test("Dalej i Wstecz przechodzą między krokami", async ({ page }) => {
    await openSmart(page);
    await page.getByRole("button", { name: "Dalej: Zakres prac B+R" }).click();
    await expect(page).toHaveURL(/krok=zakres-prac/);
    await expect(page.getByRole("heading", { level: 2, name: "Zakres prac B+R" })).toBeVisible();
    await expect(step(page, "Zakres prac B+R")).toHaveAttribute("aria-current", "step");
    await page.getByRole("button", { name: "Wstecz" }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Informacje o projekcie" })).toBeVisible();
  });

  test("autozapis przetrwa przeładowanie", async ({ page }) => {
    await openSmart(page);
    await page.getByLabel("Tytuł projektu").fill("Tytuł z autozapisu");
    await expect(page.getByText(/Zapisano w przeglądarce · \d{2}:\d{2}/)).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Tytuł projektu")).toHaveValue("Tytuł z autozapisu");
  });

  test("nieznany krok pokazuje pierwszy krok z brakami", async ({ page }) => {
    await page.goto("/calls/demo-smart/apply?krok=nie-ma-takiego");
    await expect(page.getByRole("heading", { level: 2, name: "Informacje o projekcie" })).toBeVisible();
  });

  test("ostrzeżenie o efekcie zachęty", async ({ page }) => {
    await openSmart(page);
    await expect(page.getByText("W preferencjach zaznaczono, że projekt już się zaczął.")).toBeVisible();
  });

  test("limit w słowach dla PhotonQBoost", async ({ page }) => {
    await page.goto("/calls/demo-photonqboost/apply?krok=wnioskodawca");
    const field = page.getByTestId("field-smeDescription");
    await field.getByRole("textbox").fill("jedno dwa trzy");
    await expect(field.getByText("3 / 50–250 słów")).toBeVisible();
    await expect(field.getByText("Za krótkie – minimum 50 słów")).toBeVisible();
  });

  test("dokument z limitem stron to tylko informacja", async ({ page }) => {
    await page.goto("/calls/demo-eic-accelerator/apply?krok=dokumenty");
    await expect(page.getByTestId("field-shortProposal")).toContainText("Osobny dokument, maks. 12 stron");
  });
});

test.describe("kroki końcowe", () => {
  test.beforeEach(async ({ page }) => {
    await mockBackend(page);
  });

  test("załączniki w podsumowaniu to tylko lista do przygotowania", async ({ page }) => {
    await page.goto("/calls/demo-smart/apply?krok=podsumowanie");
    await expect(page.getByRole("heading", { level: 3, name: "Do przygotowania" })).toBeVisible();
    const list = page.getByRole("list", { name: "Załączniki do przygotowania" });
    await expect(list.getByRole("listitem")).toHaveCount(1);
    await expect(list).toContainText("Model finansowy · wymagany");
    await expect(list).toContainText("XLSX lub XLS");
    await expect(list).toContainText("Excel według wzoru z regulaminu");
    await expect(page.getByText("Pliki dodajesz w LSI PARP przy składaniu wniosku.")).toBeVisible();

    await expect(page.locator("input[type=file]")).toHaveCount(0);
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Model finansowy|Załączniki/ })).toHaveCount(0);
    await expect(page.getByText(/Załączniki: \d+ z \d+/)).toHaveCount(0);
  });

  test("stary szkic ze stanem załączników wczytuje się bez błędu", async ({ page }) => {
    const file = { name: "model.xlsx", size: 2048, type: "", addedAt: new Date().toISOString() };
    const stored = { ...completeSmartDraft(), attachments: { "model-finansowy": file, inny: true } };
    await seedDraft(page, stored);
    await page.goto("/calls/demo-smart/apply?krok=podsumowanie");
    await expect(page.getByRole("heading", { level: 2, name: "Podsumowanie" })).toBeVisible();
    await expect(page.getByText("Zapisanego szkicu nie dało się odczytać")).toHaveCount(0);
    await expect(page.getByText("Wszystkie wymagane pola są uzupełnione.")).toBeVisible();
    await expect(page.getByText("model.xlsx")).toHaveCount(0);
  });

  test("lista kroków nie ma osobnego kroku załączników", async ({ page }) => {
    await openSmart(page);
    await expect(step(page, "Podsumowanie")).toBeVisible();
    await expect(step(page, "Załączniki")).toHaveCount(0);
  });

  test("stary adres kroku załączników prowadzi do podsumowania", async ({ page }) => {
    await page.goto("/calls/demo-smart/apply?krok=zalaczniki");
    await expect(page).toHaveURL(/krok=podsumowanie/);
    await expect(page.getByRole("heading", { level: 2, name: "Podsumowanie" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "Do przygotowania" })).toBeVisible();
  });

  test("nabór bez załączników nie pokazuje listy do przygotowania", async ({ page }) => {
    await page.goto("/calls/demo-photonqboost/apply?krok=podsumowanie");
    await expect(page.getByRole("heading", { level: 2, name: "Podsumowanie" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "Do przygotowania" })).toHaveCount(0);
    await expect(page.getByText(/Pliki dodajesz w/)).toHaveCount(0);
    await expect(step(page, "Podsumowanie")).toContainText("braki, eksport");
  });

  test("podsumowanie z brakami nie przechodzi dalej", async ({ page }) => {
    await page.goto("/calls/demo-smart/apply?krok=podsumowanie");
    await page.getByRole("button", { name: "Przejdź do złożenia" }).click();
    const missing = page.getByRole("heading", { name: /Uzupełnij przed złożeniem \(\d+\)/ });
    await expect(missing).toBeVisible();
    await expect(missing).toBeFocused();
    await expect(page).not.toHaveURL(/zlozenie/);
  });

  test("link do braku otwiera krok i ustawia kursor w polu", async ({ page }) => {
    await page.goto("/calls/demo-smart/apply?krok=podsumowanie");
    await page.getByRole("link", { name: /Data zakończenia/ }).click();
    await expect(page).toHaveURL(/krok=informacje-o-projekcie/);
    await expect(page.getByLabel("Data zakończenia")).toBeFocused();
  });

  test("ekran złożenia bez gotowego wniosku wraca do podsumowania", async ({ page }) => {
    await page.goto("/calls/demo-smart/apply?krok=zlozenie");
    await expect(page).toHaveURL(/krok=podsumowanie/);
    await expect(page.getByRole("heading", { level: 2, name: "Podsumowanie" })).toBeVisible();
  });

  test("kompletny wniosek przechodzi do ekranu złożenia bez dodawania załączników", async ({ page }) => {
    await seedDraft(page, completeSmartDraft());
    await page.goto("/calls/demo-smart/apply?krok=podsumowanie");
    await expect(page.getByText("Uzupełnij przed złożeniem")).toHaveCount(0);
    await page.getByRole("button", { name: "Przejdź do złożenia" }).click();

    await expect(page).toHaveURL(/krok=zlozenie/);
    await expect(page.getByRole("heading", { level: 2, name: "Gotowe do przeniesienia" })).toBeVisible();
    await expect(page.getByText("Grantoo nic nie wysyła.")).toBeVisible();
    const open = page.getByRole("link", { name: "Otwórz LSI PARP" });
    await expect(open).toHaveAttribute("href", "https://lsi.parp.gov.pl");
    await expect(open).toHaveAttribute("target", "_blank");
    await expect(page.getByText("Wyślij wniosek przed 29.12.2026.")).toBeVisible();
    await expect(page.getByText("Dodaj załączniki z listy Do przygotowania.")).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { level: 2, name: "Gotowe do przeniesienia" })).toBeVisible();

    await page.getByRole("button", { name: "Wróć do edycji" }).click();
    await step(page, "Informacje o projekcie").click();
    await page.getByLabel("Tytuł projektu").fill("Nowy tytuł");
    await page.goto("/calls/demo-smart/apply?krok=zlozenie");
    await expect(page).toHaveURL(/krok=podsumowanie/);
  });

  test("eksport otwiera wersję do druku", async ({ page }) => {
    await page.goto("/calls/demo-smart/apply");
    const [printable] = await Promise.all([
      page.context().waitForEvent("page"),
      page.getByRole("button", { name: "Eksport szkicu" }).first().click(),
    ]);
    await expect(printable.getByRole("heading", { level: 1 })).toContainText(smartTitle);
    await expect(printable.getByText("— brak —").first()).toBeVisible();
    await expect(printable.getByRole("heading", { level: 2, name: "Do przygotowania" })).toBeVisible();
    await expect(printable.getByRole("listitem").filter({ hasText: "Model finansowy · wymagany · XLSX lub XLS" })).toBeVisible();
  });
});

test.describe("poprawki po przeglądzie", () => {
  test("zmiana zapisuje się, gdy zaraz po wpisaniu przejdziesz na inną stronę", async ({ page }) => {
    await mockBackend(page);
    await page.goto("/calls/demo-smart/apply?krok=informacje-o-projekcie");
    await page.getByLabel("Tytuł projektu").fill("Ostatnia zmiana");
    await page.getByRole("link", { name: "Nabory" }).first().click();
    await expect(page).toHaveURL(/\/calls$/);
    const key = draftKey("demo-user", "demo-smart");
    await expect
      .poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "{}").answers?.title ?? null, key))
      .toBe("Ostatnia zmiana");
  });

  test("ekran złożenia pokazuje aktualny termin naboru, a nie ten zapisany w szkicu", async ({ page }) => {
    await mockBackend(page);
    const draft = completeSmartDraft();
    const stale = { ...draft, status: "ready", call: { ...draft.call, deadline: "2026-12-01" } };
    await seedDraft(page, stale);
    await page.goto("/calls/demo-smart/apply?krok=zlozenie");
    await expect(page.getByRole("heading", { level: 2, name: "Gotowe do przeniesienia" })).toBeVisible();
    await expect(page.getByText("Wyślij wniosek przed 29.12.2026.")).toBeVisible();
    await expect(page.getByText("Wyślij wniosek przed 01.12.2026.")).toHaveCount(0);
  });

  test("szkic oznaczony jako gotowy, ale z brakami, nie pokazuje ekranu złożenia", async ({ page }) => {
    await mockBackend(page);
    const draft = completeSmartDraft();
    const incomplete = { ...draft, status: "ready", answers: { ...draft.answers, title: "" } };
    await seedDraft(page, incomplete);
    await page.goto("/calls/demo-smart/apply?krok=zlozenie");
    await expect(page).toHaveURL(/krok=podsumowanie/);
    await expect(page.getByRole("heading", { name: /Uzupełnij przed złożeniem \(1\)/ })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Gotowe do przeniesienia" })).toHaveCount(0);
  });

  test("instytucja odczytana przez AI ma w nagłówku gwiazdkę z wyjaśnieniem", async ({ page }) => {
    await mockBackend(page);
    await page.goto("/calls/demo-photonqboost/apply");
    const header = page.getByRole("heading", { level: 1, name: "Wniosek: PhotonQBoost OC2-2026 – Solutions" }).locator("..");
    const mark = header.getByTestId("ai-mark");
    await expect(mark).toBeVisible();
    await expect(mark).toHaveAccessibleDescription(/wyodrębniła AI/);
  });

  test("instytucja ze źródła nie ma gwiazdki", async ({ page }) => {
    await mockBackend(page);
    await page.goto("/calls/demo-smart/apply");
    await expect(page.getByRole("heading", { level: 1, name: `Wniosek: ${smartTitle}` })).toBeVisible();
    await expect(page.getByTestId("ai-mark")).toHaveCount(0);
  });

  test("usunięty nabór z zapisanym szkicem też daje eksport", async ({ page }) => {
    await mockBackend(page);
    await seedDraft(page, { ...completeSmartDraft(), callId: "zniknal" });
    await page.goto("/calls/zniknal/apply");
    await expect(page.getByText("Nie ma już tego naboru")).toBeVisible();
    await expect(page.getByRole("button", { name: "Eksport szkicu" })).toBeVisible();
  });
});

test.describe("gdy coś nie działa", () => {
  test("nabór bez definicji dostaje szablon ogólny", async ({ page }) => {
    await mockBackend(page);
    const call = mockCalls.data.find((c) => c.id === "demo-eurogranty")!;
    await page.goto("/calls/demo-eurogranty/apply");
    await expect(page.getByText("Ten nabór nie ma jeszcze własnego wzoru w Grantoo.")).toBeVisible();
    await expect(page.getByRole("link", { name: "regulaminie" })).toHaveAttribute("href", call.url!);

    await openSmart(page);
    await expect(page.getByText("Ten nabór nie ma jeszcze własnego wzoru w Grantoo.")).toHaveCount(0);
  });

  test("profil firmy nie wczytał się, a ponowna próba dopełnia pola", async ({ page }) => {
    const backend = await mockBackend(page);
    backend.failing.add("companies");
    await page.goto("/calls/demo-smart/apply?krok=wnioskodawca");
    const notice = page.getByText("Nie udało się wczytać profilu firmy – pola nie zostały wypełnione automatycznie");
    await expect(page.getByLabel("Nazwa wnioskodawcy")).toHaveValue("", { timeout: 2_500 });
    await expect(notice).toBeVisible({ timeout: 2_500 });
    await page.getByLabel("NIP").fill("1234567890");

    await expect(page.getByRole("button", { name: "Spróbuj ponownie" })).toBeEnabled({ timeout: 15_000 });
    backend.failing.delete("companies");
    await page.getByRole("button", { name: "Spróbuj ponownie" }).click();
    await expect(notice).toHaveCount(0);
    await expect(page.getByLabel("Nazwa wnioskodawcy")).toHaveValue("Przykładowa Sp. z o.o.");
    await expect(page.getByLabel("NIP")).toHaveValue("1234567890");
  });

  test("profil firmy, który się nie wczytuje, nie blokuje formularza", async ({ page }) => {
    const backend = await mockBackend(page);
    backend.failing.add("companies");
    await page.goto("/calls");
    const card = page.getByTestId("call-card").filter({ hasText: smartTitle });
    await card.getByRole("link", { name: "Złóż wniosek" }).click();
    await expect(page.getByText(/Nie udało się wczytać profilu firmy/)).toBeVisible({ timeout: 2_500 });
    await expect(page.getByRole("heading", { level: 2, name: "Wnioskodawca" })).toBeVisible({ timeout: 2_500 });
  });

  test("uszkodzony szkic zaczyna się od nowa z informacją", async ({ page }) => {
    await mockBackend(page);
    await page.addInitScript((key) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, "{zepsuty");
    }, draftKey("demo-user", "demo-smart"));
    await page.goto("/calls/demo-smart/apply");
    const notice = page.getByText("Zapisanego szkicu nie dało się odczytać");
    await expect(notice).toBeVisible();
    await expect(page.getByText(/Zapisano w przeglądarce/)).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: `Wniosek: ${smartTitle}` })).toBeVisible();
    await expect(notice).toHaveCount(0);
  });
});

test.describe("telefon i ciemny motyw", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await mockBackend(page);
  });

  test("Dalej jest na pełną szerokość nad Wstecz", async ({ page }) => {
    await page.goto("/calls/demo-smart/apply?krok=informacje-o-projekcie");
    const next = await page.getByRole("button", { name: /^Dalej:/ }).boundingBox();
    const back = await page.getByRole("button", { name: "Wstecz" }).boundingBox();
    expect(next && back).toBeTruthy();
    expect(next!.y + next!.height).toBeLessThanOrEqual(back!.y);
    expect(next!.width).toBeGreaterThan(300);
    expect(Math.abs(next!.width - back!.width)).toBeLessThan(2);
  });

  test("lista kroków zwija się do Krok N z M", async ({ page }) => {
    const total = definitionFor(mockCalls.data.find((c) => c.id === "demo-smart")!).sections.length + 1;
    await page.goto("/calls/demo-smart/apply?krok=informacje-o-projekcie");
    await expect(steps(page).getByText(`Krok 2 z ${total}`)).toBeVisible();
    await expect(step(page, "Podsumowanie")).toHaveCount(0);

    await steps(page).getByText(`Krok 2 z ${total}`).click();
    await step(page, "Podsumowanie").click();
    await expect(page).toHaveURL(/krok=podsumowanie/);
    await expect(steps(page).getByText(`Krok ${total} z ${total}`)).toBeVisible();
  });

  test("ciemny motyw: formularz czytelny, główny przycisk ma kontrast", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await page.goto("/calls/demo-smart/apply?krok=informacje-o-projekcie");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByLabel("Tytuł projektu")).toBeVisible();
    const colors = await page
      .getByRole("button", { name: /^Dalej:/ })
      .evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
    expect(colors[0]).not.toBe(colors[1]);
    const field = await page
      .getByLabel("Tytuł projektu")
      .evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
    expect(field[0]).not.toBe(field[1]);
  });
});

const smartCriterion = {
  name: "Innowacyjność przedmiotu wdrożenia",
  caveat: "Kryteria naboru wdrożeniowego N9 tego samego programu. Dla naboru 003/26 nie ustalono.",
};

function criterionButton(page: Page, fieldId: string) {
  return page.getByTestId(`field-${fieldId}`).getByRole("button", { name: "Co ocenia komisja" });
}

function layoutBoxes(page: Page) {
  return page.locator("main input, main textarea, main select, main button, main [data-testid^=field-]").evaluateAll((els) =>
    els
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)
      .map((r) => [r.x + scrollX, r.y + scrollY, r.width, r.height].map(Math.round)),
  );
}

async function hideNextDevBadge(page: Page) {
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
}

async function placeTrigger(page: Page, trigger: Locator, where: "top" | "bottom") {
  await page.evaluate(() => {
    document.body.style.paddingBottom = "100vh";
  });
  await trigger.evaluate((el, where) => {
    const nav = document.querySelector('nav[aria-label="Główna"]')?.getBoundingClientRect();
    const covered = nav && nav.top <= 0 && nav.height < innerHeight / 2 ? nav.bottom : 0;
    const box = el.getBoundingClientRect();
    const target = where === "top" ? covered + 8 : innerHeight - box.height - 8;
    window.scrollBy(0, box.top - target);
  }, where);
}

const longestCriteria = mockCalls.data
  .flatMap((call) => {
    const definition = definitionFor(call);
    return definition.sections.flatMap((section) =>
      section.fields.flatMap((field) => {
        const criterion = definition.criteria.find((c) => c.id === field.criterion);
        if (!criterion) return [];
        const text = [criterion.name, criterion.scoring, criterion.description, criterionSource(criterion, definition)].join(" ");
        return [{ callId: call.id, sectionId: section.id, fieldId: field.id, length: text.length }];
      }),
    );
  })
  .sort((a, b) => b.length - a.length)
  .filter((item, index, all) => all.findIndex((other) => other.callId === item.callId) === index)
  .slice(0, 3);

test.describe("co ocenia komisja – dymek", () => {
  test.beforeEach(async ({ page }) => {
    await mockBackend(page);
  });

  test("najechanie pokazuje dymek dopiero po 1 s, a zjechanie go chowa", async ({ page }) => {
    await openSmart(page);
    const button = criterionButton(page, "shortDescription");
    const bubble = await tooltipOf(button);
    await expect(bubble).toBeHidden();
    await expect(bubble).toContainText(smartCriterion.name);
    await expect(bubble).toContainText(smartCriterion.caveat);
    await expect(button).not.toHaveAttribute("aria-expanded");

    await button.hover();
    await page.waitForTimeout(700);
    await expect(bubble).toBeHidden();
    await expect(bubble).toBeVisible({ timeout: 1000 });
    await expect(page.getByRole("tooltip")).toContainText(smartCriterion.name);

    await page.mouse.move(0, 0);
    await expect(bubble).toBeHidden();
  });

  test("krótkie przejechanie nie pokazuje dymka, a przejście na dymek go nie chowa", async ({ page }) => {
    await openSmart(page);
    const button = criterionButton(page, "shortDescription");
    const bubble = await tooltipOf(button);
    await button.hover();
    await page.waitForTimeout(500);
    await page.mouse.move(0, 0);
    await page.waitForTimeout(1000);
    await expect(bubble).toBeHidden();

    await button.hover();
    await expect(bubble).toBeVisible();
    const changes = await watchHidden(bubble);
    await moveFromTriggerOntoTooltip(page, button, bubble);
    await page.waitForTimeout(300);
    await expect(bubble).toBeVisible();
    expect(await changes()).toBe(0);
  });

  test("fokus z klawiatury pokazuje dymek od razu, Escape go chowa", async ({ page }) => {
    await openSmart(page);
    const field = page.getByTestId("field-shortDescription");
    const button = criterionButton(page, "shortDescription");
    const bubble = await tooltipOf(button);
    await field.getByRole("textbox").focus();
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    await expect(bubble).toBeVisible({ timeout: 500 });

    await page.keyboard.press("Escape");
    await expect(bubble).toBeHidden();
    await expect(button).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(bubble).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(bubble).toBeHidden();
  });

  test("dymek leży nad interfejsem, nie przesuwa pól, a strzałka wskazuje ikonę nad i pod nią", async ({ page }) => {
    await openSmart(page);
    const button = criterionButton(page, "shortDescription");
    const bubble = await tooltipOf(button);
    await placeTrigger(page, button, "bottom");
    const before = await layoutBoxes(page);
    for (const [where, side] of [["bottom", "above"], ["top", "below"]] as const) {
      await placeTrigger(page, button, where);
      await button.focus();
      await expect(bubble).toBeVisible();
      await expect(bubble).toHaveCSS("position", "fixed");
      await expect(bubble).toHaveAttribute("data-side", side);
      await expectOnScreenAndOnTop(page, bubble);
      await expectArrowOver(bubble, button.locator("svg"));
      expect(await layoutBoxes(page)).toEqual(before);
      await button.blur();
      await expect(bubble).toBeHidden();
    }
    expect(await layoutBoxes(page)).toEqual(before);
    await expect(page.getByTestId("field-shortDescription").getByText(smartCriterion.name)).toBeHidden();
  });
});

test.describe("co ocenia komisja – dotyk", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test.beforeEach(async ({ page }) => {
    await mockBackend(page);
  });

  test("dotknięcie pokazuje dymek, kolejne chowa, dotknięcie obok też chowa", async ({ page }) => {
    await openSmart(page);
    const button = criterionButton(page, "shortDescription");
    const bubble = await tooltipOf(button);
    await button.scrollIntoViewIfNeeded();
    const before = await layoutBoxes(page);
    for (const visible of [true, false, true]) {
      await button.tap();
      if (visible) await expect(bubble).toBeVisible({ timeout: 500 });
      else await expect(bubble).toBeHidden();
    }
    await expectOnScreenAndOnTop(page, bubble);
    await expectArrowOver(bubble, button.locator("svg"));
    expect(await layoutBoxes(page)).toEqual(before);

    await page.getByRole("heading", { level: 2, name: "Informacje o projekcie" }).tap();
    await expect(bubble).toBeHidden();
  });
});

test.describe("co ocenia komisja – telefon 320 px", () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test.beforeEach(async ({ page }) => {
    await mockBackend(page);
  });

  for (const item of longestCriteria) {
    test(`najdłuższe kryterium (${item.callId}, ${item.fieldId}) mieści się na ekranie nad i pod ikoną`, async ({ page }) => {
      await page.goto(`/calls/${item.callId}/apply?krok=${item.sectionId}`);
      await hideNextDevBadge(page);
      const button = criterionButton(page, item.fieldId);
      const bubble = await tooltipOf(button);
      for (const [where, side] of [["bottom", "above"], ["top", "below"]] as const) {
        await placeTrigger(page, button, where);
        const before = await layoutBoxes(page);
        await button.tap();
        await expect(bubble).toBeVisible();
        await expect(bubble).toHaveAttribute("data-side", side);
        await expectOnScreenAndOnTop(page, bubble);
        await expectArrowOver(bubble, button.locator("svg"));
        const clipped = await bubble.evaluate((el) => {
          const box = el.getBoundingClientRect();
          return [...el.querySelectorAll(":scope > span:not([aria-hidden])")].filter((line) => {
            const r = line.getBoundingClientRect();
            return r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom;
          }).length;
        });
        expect(clipped).toBe(0);
        expect(await layoutBoxes(page)).toEqual(before);
        await button.tap();
        await expect(bubble).toBeHidden();
      }
    });
  }
});

const callsByDefinition = [
  ...new Map(mockCalls.data.map((call) => [definitionFor(call).id, { callId: call.id, definition: definitionFor(call) }])).values(),
];

function stepGuide(page: Page) {
  return page.getByTestId("step-guide");
}

test.describe("opisy kroków", () => {
  test.beforeEach(async ({ page }) => {
    await mockBackend(page);
  });

  test("opis pod nagłówkiem ma 14 px i odstęp 4 px we wszystkich krokach, podsumowaniu i ekranie złożenia", async ({ page }) => {
    const expected = { fontSize: "14px", lineHeight: "22.75px", marginTop: "4px" };
    const style = (locator: Locator) =>
      locator.evaluate((el) => {
        const css = getComputedStyle(el);
        return { fontSize: css.fontSize, lineHeight: css.lineHeight, marginTop: css.marginTop };
      });
    await seedDraft(page, completeSmartDraft());
    const definition = definitionFor(mockCalls.data.find((c) => c.id === "demo-smart")!);
    for (const step of [...definition.sections.map((s) => s.id), "podsumowanie"]) {
      await page.goto(`/calls/demo-smart/apply?krok=${step}`);
      const description = page.getByTestId("step-description");
      await expect(description).toBeVisible();
      expect(await style(description)).toEqual(expected);
    }
    await page.getByRole("button", { name: "Przejdź do złożenia" }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Gotowe do przeniesienia" })).toBeVisible();
    const submit = page.getByTestId("step-description");
    await expect(submit).toHaveText(definition.submit!.intro);
    expect(await style(submit)).toEqual(expected);
  });

  for (const { callId, definition } of callsByDefinition) {
    test(`każdy krok ${definition.id} ma wstęp i zwinięty blok „Jak dobrze wypełnić tę część”`, async ({ page }) => {
      for (const section of definition.sections) {
        await page.goto(`/calls/${callId}/apply?krok=${section.id}`);
        await expect(page.getByRole("heading", { level: 2, name: section.title })).toBeVisible();
        await expect(page.getByTestId("step-description")).toHaveText(section.intro!);
        await expect(stepGuide(page)).not.toHaveAttribute("open");
        await expect(stepGuide(page).locator("summary")).toContainText("Jak dobrze wypełnić tę część");
      }
      await page.goto(`/calls/${callId}/apply?krok=podsumowanie`);
      await expect(page.getByTestId("step-description")).toHaveText(definition.summary!.intro);
      await expect(stepGuide(page).locator("summary")).toContainText("Jak sprawdzić wniosek przed złożeniem");
    });
  }

  test("blok rozwija się kliknięciem i klawiaturą, a na kolejnym kroku znów jest zwinięty", async ({ page }) => {
    const definition = definitionFor(mockCalls.data.find((c) => c.id === "demo-smart")!);
    const rynek = definition.sections.find((s) => s.id === "rynek")!;
    await page.goto("/calls/demo-smart/apply?krok=rynek");
    const guide = stepGuide(page);
    const summary = guide.locator("summary");
    await expect(guide.getByRole("heading", { level: 3, name: "Przygotuj" })).toBeHidden();

    await summary.click();
    await expect(guide).toHaveAttribute("open");
    for (const name of ["Przygotuj", "Na co patrzą oceniający", "Wskazówki"]) {
      await expect(guide.getByRole("heading", { level: 3, name })).toBeVisible();
    }
    for (const item of [...rynek.prepare!, ...rynek.reviewers!, ...rynek.tips!]) await expect(guide.getByText(item)).toBeVisible();

    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(guide).not.toHaveAttribute("open");
    await page.keyboard.press("Space");
    await expect(guide).toHaveAttribute("open");

    await page.getByRole("button", { name: /^Dalej:/ }).click();
    await expect(page).toHaveURL(/krok=zespol-i-zasoby/);
    await expect(stepGuide(page)).not.toHaveAttribute("open");
  });

  test("podsumowanie i ekran złożenia mają teksty zależne od systemu", async ({ page }) => {
    await seedDraft(page, completeSmartDraft());
    await page.goto("/calls/demo-smart/apply?krok=podsumowanie");
    await stepGuide(page).locator("summary").click();
    for (const name of ["Co sprawdzić", "Jak przebiega ocena", "Najczęstsze braki"]) {
      await expect(stepGuide(page).getByRole("heading", { level: 3, name })).toBeVisible();
    }
    await expect(stepGuide(page)).toContainText("LSI liczy Enter jako znak");

    await page.getByRole("button", { name: "Przejdź do złożenia" }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Gotowe do przeniesienia" })).toBeVisible();
    await expect(page.getByTestId("step-description")).toContainText("LSI PARP");
    const guide = stepGuide(page);
    await expect(guide).not.toHaveAttribute("open");
    await guide.locator("summary").click();
    await expect(guide.getByRole("heading", { level: 3, name: "Przygotuj do wysyłki" })).toBeVisible();
    await expect(guide).toContainText("zasady podpisu podaje regulamin naboru");
    await expect(guide).toContainText("Nie zostawiaj wysyłki na ostatni dzień naboru.");
  });

  test("EIC przy złożeniu podaje zalecenie F&T o 48 godzinach zamiast ogólnej wskazówki", async ({ page }) => {
    await seedDraft(page, completeDraft("demo-eic-accelerator"));
    await page.goto("/calls/demo-eic-accelerator/apply?krok=podsumowanie");
    await expect(page.getByTestId("step-description")).toContainText("Funding & Tenders Portal");
    await page.getByRole("button", { name: "Przejdź do złożenia" }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Gotowe do przeniesienia" })).toBeVisible();
    const guide = stepGuide(page);
    await guide.locator("summary").click();
    await expect(guide).toContainText("Podręcznik portalu F&T zaleca składanie wniosku co najmniej 48 godzin przed zamknięciem naboru.");
    await expect(guide).not.toContainText("ostatni dzień naboru");
  });
});

test.describe("opisy kroków – telefon 320 px", () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test.beforeEach(async ({ page }) => {
    await mockBackend(page);
  });

  test("rozwinięty blok mieści się w szerokości ekranu i rozwija się dotknięciem", async ({ page }) => {
    for (const step of ["wnioskodawca", "rynek", "podsumowanie"]) {
      await page.goto(`/calls/demo-smart/apply?krok=${step}`);
      const guide = stepGuide(page);
      await guide.locator("summary").tap();
      await expect(guide).toHaveAttribute("open");
      const box = (await guide.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    }
  });
});

test("wylogowany trafia na logowanie", async ({ page }) => {
  await mockBackend(page, { loggedIn: false });
  await page.goto("/calls/demo-smart/apply");
  await expect(page).toHaveURL(/\/login/);
});
