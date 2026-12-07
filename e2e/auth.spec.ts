import { expect, test } from "@playwright/test";

test.beforeAll(async ({ request }) => {
  const ok = await request
    .get("http://localhost:8080/health")
    .then((res) => res.ok())
    .catch(() => false);
  test.skip(!ok, "Backend nie działa na localhost:8080");
});

test("rejestracja, logowanie i wylogowanie", async ({ page }) => {
  const email = `test-${Date.now()}@example.com`;
  const password = "haslo1234";
  const form = page.locator("form").filter({ visible: true });

  await page.goto("/register");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Hasło", { exact: true }).fill(password);
  await form.getByLabel("Powtórz hasło").fill(password);
  await form.getByRole("button", { name: "Zarejestruj", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);

  await expect(form.getByRole("heading", { name: "Logowanie" })).toBeVisible();
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Hasło").fill(password);
  await form.getByRole("button", { name: "Zaloguj", exact: true }).click();
  await expect(page).toHaveURL(/\/calls$/);
  await expect(page.getByRole("navigation")).toContainText(email);

  await page.getByRole("button", { name: "Wyloguj" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Zaloguj się" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Nabory", exact: true })).toHaveCount(0);
});

test("złe hasło pokazuje błąd", async ({ page }) => {
  const form = page.locator("form").filter({ visible: true });

  await page.goto("/login");
  await form.getByLabel("Email").fill("nie-ma-takiego@example.com");
  await form.getByLabel("Hasło").fill("zlehaslo123");
  await form.getByRole("button", { name: "Zaloguj", exact: true }).click();
  await expect(form.getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});