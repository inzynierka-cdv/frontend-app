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
test("filtr regionu zostawia nabory z regionu i ogólnopolskie", async ({ page }) => {
  await page.getByLabel("Region").selectOption("mazowieckie");
  const cards = page.getByTestId("call-card");
  await expect(cards).toHaveCount(5);
  await expect(cards.filter({ hasText: "Bon na cyfryzację – Mazowsze" })).toBeVisible();
  await expect(cards.filter({ hasText: "Szkolenia pracowników – Śląsk" })).toHaveCount(0);
  await expect(cards.filter({ hasText: "cała Polska" })).toHaveCount(4);
});

test("filtr typu dotacji", async ({ page }) => {
  await page.getByLabel("Forma wsparcia").selectOption({ label: "Pożyczka" });
  const cards = page.getByTestId("call-card");
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Pożyczka na OZE");
});

test("filtr szansy", async ({ page }) => {
  await page.getByLabel("Szansa").selectOption({ label: "Kwalifikujesz się" });
  const cards = page.getByTestId("call-card");
  await expect(cards).toHaveCount(3);
  for (const card of await cards.all()) {
    await expect(card).toContainText("Kwalifikujesz się");
  }
});

test("filtry działają razem i można je wyczyścić", async ({ page }) => {
  await page.getByLabel("Szansa").selectOption({ label: "Kwalifikujesz się" });
  await page.getByLabel("Region").selectOption("mazowieckie");
  await page.getByLabel("Forma wsparcia").selectOption({ label: "Grant kaskadowy" });
  await expect(page.getByTestId("call-card")).toHaveCount(1);
  await expect(page.getByTestId("call-card")).toContainText("AI w produkcji");

  await page.getByLabel("Forma wsparcia").selectOption({ label: "Bon" });
  await expect(page.getByText("Brak naborów dla wybranych filtrów")).toBeVisible();

  await page.getByRole("button", { name: "Wyczyść filtry" }).click();
  await expect(page.getByTestId("call-card")).toHaveCount(8);
  await expect(page.getByLabel("Szansa")).toHaveValue("");
  await expect(page.getByLabel("Region")).toHaveValue("");
  await expect(page.getByLabel("Forma wsparcia")).toHaveValue("");
});
