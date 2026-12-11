import { expect, test, type Page } from "@playwright/test";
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

test("wylogowany trafia na logowanie", async ({ page }) => {
  await mockBackend(page, { loggedIn: false });
  await page.goto("/calls/demo-smart/apply");
  await expect(page).toHaveURL(/\/login/);
});
