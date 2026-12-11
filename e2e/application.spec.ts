import { expect, test, type Page } from "@playwright/test";
import { definitionFor } from "../src/lib/application/match";
import { newDraft } from "../src/lib/application/draft";
import { draftKey } from "../src/lib/application/storage";
import { fieldError } from "../src/lib/application/validate";
import { demoCalls } from "../src/lib/mocks/demo/data";
import type { ApplicationField } from "../src/lib/schemas/application";
import { mockBackend } from "./demo-backend";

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
  const call = demoCalls.find((c) => c.id === "demo-smart")!;
  const definition = definitionFor(call);
  const draft = newDraft(call.id, definition, { title: call.title, institution: call.institution, deadline: call.closesAt ?? call.deadline, url: call.url }, new Date());
  for (const field of definition.sections.flatMap((s) => s.fields)) {
    if (field.type !== "document") draft.answers[field.id] = sampleValue(field);
  }
  for (const field of definition.sections.flatMap((s) => s.fields)) {
    if (fieldError(field, draft.answers)) throw new Error(`Pole ${field.id} nie przechodzi walidacji`);
  }
  for (const attachment of definition.attachments) draft.attachments[attachment.id] = true;
  return draft;
}

async function seedDraft(page: Page, draft: ReturnType<typeof completeSmartDraft>) {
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

  test("podpowiedź komisji rozwija się przy polu", async ({ page }) => {
    await openSmart(page);
    const field = page.getByTestId("field-shortDescription");
    const toggle = field.getByRole("button", { name: "Co ocenia komisja" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(field.getByText("Innowacyjność przedmiotu wdrożenia")).toBeVisible();
    await expect(field.getByText(/inny nabór|naboru wdrożeniowego N9/)).toBeVisible();
    await toggle.click();
    await expect(field.getByText("Innowacyjność przedmiotu wdrożenia")).toHaveCount(0);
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

  test("załącznik synchronizuje się między krokiem a podsumowaniem", async ({ page }) => {
    await page.goto("/calls/demo-smart/apply?krok=zalaczniki");
    const inStep = page.getByRole("checkbox", { name: /Model finansowy/ });
    await expect(step(page, "Załączniki")).toContainText("0 z 1 przygotowanych");
    await inStep.check();
    await expect(step(page, "Załączniki")).toContainText("1 z 1 przygotowanych");

    await step(page, "Podsumowanie").click();
    const inSummary = page.getByRole("checkbox", { name: /Model finansowy/ });
    await expect(inSummary).toBeChecked();
    await inSummary.uncheck();
    await expect(step(page, "Załączniki")).toContainText("0 z 1 przygotowanych");

    await step(page, "Załączniki").click();
    await expect(page.getByRole("checkbox", { name: /Model finansowy/ })).not.toBeChecked();
    await page.getByRole("checkbox", { name: /Model finansowy/ }).check();
    await step(page, "Podsumowanie").click();
    await expect(page.getByRole("checkbox", { name: /Model finansowy/ })).toBeChecked();
    await expect(step(page, "Załączniki")).toContainText("1 z 1 przygotowanych");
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

  test("kompletny wniosek przechodzi do ekranu złożenia", async ({ page }) => {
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
  });
});

test("wylogowany trafia na logowanie", async ({ page }) => {
  await mockBackend(page, { loggedIn: false });
  await page.goto("/calls/demo-smart/apply");
  await expect(page).toHaveURL(/\/login/);
});
