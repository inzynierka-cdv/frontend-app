import { expect, test } from "@playwright/test";
import { signUpAndLogIn } from "./session";

test.beforeAll(async ({ request }) => {
  const ok = await request
    .get("http://localhost:8080/health")
    .then((res) => res.ok())
    .catch(() => false);
  test.skip(!ok, "Backend nie działa na localhost:8080");
});

test.beforeEach(async ({ page }) => {
  await signUpAndLogIn(page);
  await expect(page.getByTestId("call-card").nth(1)).toBeVisible();
});

test("gwiazdka zapisuje nabór, a zdjęcie gwiazdki zabiera go z shortlisty", async ({ page }) => {
  const card = page.getByTestId("call-card").first();
  const title = (await card.locator("h2").innerText()).trim();

  await card.getByRole("button", { name: "Oznacz gwiazdką" }).click();
  await expect(card.getByRole("button", { name: "Usuń gwiazdkę" })).toBeVisible();

  await page.getByRole("navigation").getByRole("link", { name: "Shortlista", exact: true }).click();
  await expect(page.getByRole("button", { name: "Zapisane (1)" })).toBeVisible();
  await expect(page.getByTestId("call-card").filter({ visible: true })).toContainText(title);

  await page.getByRole("navigation").getByRole("link", { name: "Nabory", exact: true }).click();
  await page.getByTestId("call-card").first().getByRole("button", { name: "Usuń gwiazdkę" }).click();
  await expect(page.getByTestId("call-card").first().getByRole("button", { name: "Oznacz gwiazdką" })).toBeVisible();

  await page.getByRole("navigation").getByRole("link", { name: "Shortlista", exact: true }).click();
  await expect(page.getByRole("button", { name: "Zapisane (0)" })).toBeVisible();
  await expect(page.getByText("Oznacz nabór gwiazdką na liście")).toBeVisible();
});

test("odłożony na później jest w drugiej zakładce", async ({ page }) => {
  const card = page.getByTestId("call-card").nth(1);
  const title = (await card.locator("h2").innerText()).trim();
  await card.getByRole("button", { name: "Na później" }).click();

  await page.getByRole("navigation").getByRole("link", { name: "Shortlista", exact: true }).click();
  await page.getByRole("button", { name: "Na później (1)" }).click();

  const visibleCards = page.getByTestId("call-card").filter({ visible: true });
  await expect(visibleCards).toHaveCount(1);
  await expect(visibleCards).toContainText(title);
});

test("nabór z gwiazdką jest pierwszy na shortliście", async ({ page }) => {
  const cards = page.getByTestId("call-card");
  const first = (await cards.nth(0).locator("h2").innerText()).trim();
  const second = (await cards.nth(1).locator("h2").innerText()).trim();

  await cards.nth(1).getByRole("button", { name: "Oznacz gwiazdką" }).click();
  await cards.nth(0).getByRole("button", { name: "Oznacz gwiazdką" }).click();

  await page.getByRole("navigation").getByRole("link", { name: "Shortlista", exact: true }).click();
  await expect(page.getByRole("button", { name: "Zapisane (2)" })).toBeVisible();

  const visibleCards = page.getByTestId("call-card").filter({ visible: true });
  await expect(visibleCards).toHaveCount(2);
  await expect(visibleCards.first()).toContainText(first);
  await expect(visibleCards.nth(1)).toContainText(second);
});
