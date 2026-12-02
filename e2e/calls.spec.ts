import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/calls");
  await expect(page.getByTestId("call-card").first()).toBeVisible();
});

test("wyszukiwanie po tytule", async ({ page }) => {
  await page.getByPlaceholder("Szukaj w tytule").fill("bon");
  await expect(page.getByTestId("call-card")).toHaveCount(1);
  await expect(page.getByTestId("call-card")).toContainText("Bon na cyfryzację");
});

test("filtr branży PKD", async ({ page }) => {
  await page.getByPlaceholder("Branża (PKD)").fill("35");
  await expect(page.getByTestId("call-card").filter({ hasText: "Pożyczka na OZE" })).toBeVisible();
  await expect(page.getByTestId("call-card").filter({ hasText: "AI w produkcji" })).toHaveCount(0);
});

test("wyczyść przywraca wszystkie nabory", async ({ page }) => {
  await page.getByPlaceholder("Szukaj w tytule").fill("bon");
  await page.getByRole("button", { name: "Wyczyść" }).click();
  await expect(page.getByTestId("call-card")).toHaveCount(8);
});