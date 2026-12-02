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