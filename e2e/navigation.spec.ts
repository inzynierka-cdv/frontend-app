import { expect, test } from "@playwright/test";

test("menu prowadzi do wszystkich stron", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Nabory" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Nabory" })).toBeVisible();

  await page.getByRole("link", { name: "Shortlista" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Shortlista" })).toBeVisible();

  await page.getByRole("link", { name: "Dodaj firmę" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dodaj firmę" })).toBeVisible();
});