import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test("menu mobilne: otwarcie, przejście na stronę i zamknięcie", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menu" });
  const nav = page.getByRole("navigation");

  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(nav.getByRole("link", { name: "Nabory", exact: true })).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await nav.getByRole("link", { name: "Nabory", exact: true }).click();

  await expect(page).toHaveURL(/\/calls$/);
  await expect(page.getByRole("heading", { level: 1, name: "Nabory" })).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(nav.getByRole("link", { name: "Shortlista", exact: true })).toBeHidden();

  await toggle.click();
  await expect(nav.getByRole("link", { name: "Nabory", exact: true })).toHaveAttribute("aria-current", "page");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(nav.getByRole("link", { name: "Nabory", exact: true })).toBeHidden();
});

test("menu mobilne zamyka się klawiszem Escape i kliknięciem obok", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menu" });
  const nabory = page.getByRole("navigation").getByRole("link", { name: "Nabory", exact: true });

  await toggle.click();
  await expect(nabory).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(nabory).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.click();
  await expect(nabory).toBeVisible();
  await page.mouse.click(195, 800);
  await expect(nabory).toBeHidden();
});
