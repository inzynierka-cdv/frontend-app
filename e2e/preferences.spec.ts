import { expect, test, type Page } from "@playwright/test";
import { signUpAndLogIn } from "./session";

test.beforeAll(async ({ request }) => {
  const ok = await request
    .get("http://localhost:8080/health")
    .then((res) => res.ok())
    .catch(() => false);
  test.skip(!ok, "Backend nie działa na localhost:8080");
});

async function openPreferences(page: Page) {
  await signUpAndLogIn(page);
  await page.goto("/onboarding/preferences");
  await expect(page.getByRole("button", { name: "Zapisz preferencje" })).toBeVisible();
}

function triState(page: Page, question: string | RegExp) {
  return page.getByRole("radiogroup", { name: question });
}

test("walidacja: obszar, województwo i kwoty", async ({ page }) => {
  await openPreferences(page);
  await page.getByRole("button", { name: "Zapisz preferencje" }).click();

  await expect(page.getByText("Wybierz co najmniej jeden obszar")).toBeVisible();
  await expect(page.getByText("Wybierz województwo")).toBeVisible();

  await page.getByLabel("Cyfryzacja").check();
  await page.getByLabel("Województwo realizacji projektu").selectOption("mazowieckie");
  await page.getByLabel("Kwota od (opcjonalnie)").fill("50000");
  await page.getByLabel("Kwota do (opcjonalnie)").fill("10000");
  await page.getByRole("button", { name: "Zapisz preferencje" }).click();

  await expect(page.getByText("Kwota maksymalna jest mniejsza od minimalnej")).toBeVisible();
  await expect(page.getByText("Wybierz co najmniej jeden obszar")).toHaveCount(0);
  await expect(page.getByText("Zapisano preferencje")).toHaveCount(0);
});

test("rozpoczęty projekt pokazuje ostrzeżenie zamiast daty startu", async ({ page }) => {
  await openPreferences(page);
  await expect(page.getByLabel("Planowany start projektu (opcjonalnie)")).toBeVisible();

  await triState(page, "Czy projekt już się rozpoczął?").getByText("Tak", { exact: true }).click();

  await expect(page.getByText("W wielu naborach rozpoczęcie projektu przed złożeniem wniosku")).toBeVisible();
  await expect(page.getByLabel("Planowany start projektu (opcjonalnie)")).toHaveCount(0);
});

test("zapisane preferencje zostają po odświeżeniu", async ({ page }) => {
  await openPreferences(page);

  await page.getByLabel("Cyfryzacja").check();
  await page.getByLabel("Badania i rozwój (B+R)").check();
  await page.getByLabel("Województwo realizacji projektu").selectOption("małopolskie");
  await page.getByLabel("Kwota od (opcjonalnie)").fill("50000");
  await page.getByLabel("Kwota do (opcjonalnie)").fill("250000");
  await page.getByLabel("Pożyczka").check();
  await triState(page, "Czy projekt już się rozpoczął?").getByText("Nie", { exact: true }).click();
  await triState(page, /odzyskać VAT/).getByText("Tak", { exact: true }).click();
  await page.getByRole("button", { name: "Zapisz preferencje" }).click();
  await expect(page.getByText("Zapisano preferencje")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: "Zapisz preferencje" })).toBeVisible();

  await expect(page.getByLabel("Cyfryzacja")).toBeChecked();
  await expect(page.getByLabel("Badania i rozwój (B+R)")).toBeChecked();
  await expect(page.getByLabel("Efektywność energetyczna")).not.toBeChecked();
  await expect(page.getByLabel("Województwo realizacji projektu")).toHaveValue("małopolskie");
  await expect(page.getByLabel("Kwota od (opcjonalnie)")).toHaveValue("50000");
  await expect(page.getByLabel("Kwota do (opcjonalnie)")).toHaveValue("250000");
  await expect(page.getByText("250 000 PLN")).toBeVisible();
  await expect(page.getByLabel("Pożyczka")).toBeChecked();
  await expect(
    triState(page, "Czy projekt już się rozpoczął?").getByRole("radio", { name: "Nie", exact: true }),
  ).toBeChecked();
  await expect(triState(page, /odzyskać VAT/).getByRole("radio", { name: "Tak", exact: true })).toBeChecked();
});
