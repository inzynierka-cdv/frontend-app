import { expect, test } from "@playwright/test";

test("menu prowadzi do wszystkich stron", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation");

  await nav.getByRole("link", { name: "Nabory", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Nabory" })).toBeVisible();

  await nav.getByRole("link", { name: "Shortlista", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Shortlista" })).toBeVisible();

  await nav.getByRole("link", { name: "Dodaj firmę", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dodaj firmę" })).toBeVisible();
});
