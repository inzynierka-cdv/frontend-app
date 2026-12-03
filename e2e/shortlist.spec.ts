import { expect, test } from "@playwright/test";

test("zapisany nabór trafia na shortlistę", async ({ page }) => {
  await page.goto("/calls");

  const card = page.getByTestId("call-card").filter({ hasText: "Bon na cyfryzację" });
  await card.getByRole("button", { name: "Zapisz" }).click();
  await expect(card.getByRole("button", { name: "Zapisane" })).toBeVisible();

  await page.getByRole("navigation").getByRole("link", { name: "Shortlista", exact: true }).click();
  await expect(page.getByRole("button", { name: "Zapisane (1)" })).toBeVisible();

  const visibleCards = page.getByTestId("call-card").filter({ visible: true });
  await expect(visibleCards).toHaveCount(1);
  await expect(visibleCards).toContainText("Bon na cyfryzację");
});

test("odłożony na później jest w drugiej zakładce", async ({ page }) => {
  await page.goto("/calls");

  const card = page.getByTestId("call-card").filter({ hasText: "Ekspansja zagraniczna" });
  await card.getByRole("button", { name: "Na później" }).click();

  await page.getByRole("navigation").getByRole("link", { name: "Shortlista", exact: true }).click();
  await page.getByRole("button", { name: "Na później (1)" }).click();

  const visibleCards = page.getByTestId("call-card").filter({ visible: true });
  await expect(visibleCards).toHaveCount(1);
  await expect(visibleCards).toContainText("Ekspansja zagraniczna");
});
test("nabór z gwiazdką jest pierwszy na shortliście", async ({ page }) => {
  await page.goto("/calls");
  const cards = page.getByTestId("call-card");

  await cards.filter({ hasText: "Bon na cyfryzację" }).getByRole("button", { name: "Oznacz gwiazdką" }).click();
  await expect(cards.filter({ hasText: "Bon na cyfryzację" }).getByRole("button", { name: "Usuń gwiazdkę" })).toBeVisible();
  for (const title of ["Badania i rozwój", "AI w produkcji"]) {
    const card = cards.filter({ hasText: title });
    await card.getByRole("button", { name: "Zapisz" }).click();
    await expect(card.getByRole("button", { name: "Zapisane" })).toBeVisible();
  }

  await page.getByRole("navigation").getByRole("link", { name: "Shortlista", exact: true }).click();
  await expect(page.getByRole("button", { name: "Zapisane (3)" })).toBeVisible();

  const visibleCards = page.getByTestId("call-card").filter({ visible: true });
  await expect(visibleCards).toHaveCount(3);
  await expect(visibleCards.first()).toContainText("Bon na cyfryzację");
  await expect(visibleCards.nth(1)).toContainText("AI w produkcji");
});
