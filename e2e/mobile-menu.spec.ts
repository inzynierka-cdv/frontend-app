import { expect, test } from "@playwright/test";
import { signUpAndLogIn } from "./session";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test.beforeEach(async ({ page, request }) => {
  const ok = await request
    .get("http://localhost:8080/health")
    .then((res) => res.ok())
    .catch(() => false);
  test.skip(!ok, "Backend nie działa na localhost:8080");
  await signUpAndLogIn(page);
});

test("menu mobilne: otwarcie, przejście na stronę i zamknięcie", async ({ page }) => {
  const toggle = page.getByRole("button", { name: "Menu" });
  const nav = page.getByRole("navigation", { name: "Główna" });

  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(nav.getByRole("link", { name: "Shortlista", exact: true })).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await nav.getByRole("link", { name: "Shortlista", exact: true }).click();

  await expect(page).toHaveURL(/\/shortlist$/);
  await expect(page.getByRole("heading", { level: 1, name: "Shortlista" })).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(nav.getByRole("link", { name: "Nabory", exact: true })).toBeHidden();

  await toggle.click();
  await expect(nav.getByRole("link", { name: "Shortlista", exact: true })).toHaveAttribute("aria-current", "page");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(nav.getByRole("link", { name: "Nabory", exact: true })).toBeHidden();
});

test("menu mobilne zamyka się klawiszem Escape i kliknięciem obok", async ({ page }) => {
  const toggle = page.getByRole("button", { name: "Menu" });
  const nabory = page.getByRole("navigation", { name: "Główna" }).getByRole("link", { name: "Nabory", exact: true });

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
