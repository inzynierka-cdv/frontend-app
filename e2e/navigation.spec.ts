import { expect, test } from "@playwright/test";
import { signUpAndLogIn } from "./session";

test("strona startowa nie pokazuje menu aplikacji", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Załóż konto" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Nabory", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Dodaj firmę", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Preferencje", exact: true })).toHaveCount(0);
});

test("gość nie wchodzi do naborów", async ({ page }) => {
  await page.goto("/calls");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Logowanie" })).toBeVisible();
});

test("menu prowadzi do wszystkich stron", async ({ page, request }) => {
  const ok = await request
    .get("http://localhost:8080/health")
    .then((res) => res.ok())
    .catch(() => false);
  test.skip(!ok, "Backend nie działa na localhost:8080");
  await signUpAndLogIn(page);
  const nav = page.getByRole("navigation", { name: "Główna" });

  await expect(page.getByRole("heading", { level: 1, name: "Nabory" })).toBeVisible();

  await nav.getByRole("link", { name: "Shortlista", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Shortlista" })).toBeVisible();

  await nav.getByRole("link", { name: "Dodaj firmę", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dodaj firmę" })).toBeVisible();

  await nav.getByRole("link", { name: "Preferencje", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Preferencje" })).toBeVisible();

  await nav.getByRole("link", { name: "Nabory", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Nabory" })).toBeVisible();
});
