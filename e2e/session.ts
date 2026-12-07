import { expect, type Page } from "@playwright/test";

export async function signUpAndLogIn(page: Page) {
  const email = `test-${Date.now()}-${Math.round(Math.random() * 1e6)}@example.com`;
  const password = "haslo1234";
  const form = page.locator("form").filter({ visible: true });

  await page.goto("/register");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Hasło", { exact: true }).fill(password);
  await form.getByLabel("Powtórz hasło").fill(password);
  await form.getByRole("button", { name: "Zarejestruj", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);

  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Hasło").fill(password);
  await form.getByRole("button", { name: "Zaloguj", exact: true }).click();
  await expect(page).toHaveURL(/\/calls$/);
  return email;
}
