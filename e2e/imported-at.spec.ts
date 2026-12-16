import { expect, test, type Page } from "@playwright/test";
import calls from "./fixtures/calls.json";
import { mockBackend } from "./demo-backend";
import { tooltipOf } from "./tooltip";

test.use({ timezoneId: "America/New_York" });

function card(page: Page, id: string) {
  const title = calls.data.find((call) => call.id === id)!.title;
  return page.getByTestId("call-card").filter({ has: page.getByRole("heading", { name: title, exact: true }) });
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-15T11:00:00Z"));
  await mockBackend(page);
});

test.describe("lista naborów", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/calls");
    await expect(page.getByTestId("call-card")).toHaveCount(calls.data.length);
  });

  test("karta z datą pokazuje, kiedy nabór trafił do Grantoo, a pełną datę w dymku", async ({ page }) => {
    await expect(card(page, "demo-smart").getByTestId("call-imported-ago")).toHaveText("Dodano dzisiaj");
    await expect(card(page, "demo-photonqboost").getByTestId("call-imported-ago")).toHaveText("Dodano 3 tygodnie temu");

    const ago = card(page, "demo-eic-accelerator").getByTestId("call-imported-ago");
    await expect(ago).toHaveText("Dodano 3 dni temu");
    await expect(ago.locator("time")).toHaveAttribute("datetime", "2026-12-12T13:05:00Z");

    const bubble = await tooltipOf(ago);
    await ago.hover();
    await expect(bubble).toBeVisible();
    await expect(bubble).toContainText("W Grantoo od 12.12.2026, 14:05");
    await expect(bubble).toContainText("pojawił się w Grantoo po pobraniu i przetworzeniu danych ze źródła");

    await page.mouse.move(0, 0);
    await ago.focus();
    await expect(bubble).toBeVisible();
  });

  test("karta bez daty niczego nie pokazuje", async ({ page }) => {
    await expect(page.getByTestId("call-imported-ago")).toHaveCount(3);
    for (const id of ["demo-eurogranty", "demo-o-cei"]) {
      await expect(card(page, id)).toBeVisible();
      await expect(card(page, id).getByTestId("call-imported-ago")).toHaveCount(0);
      await expect(card(page, id)).not.toContainText("Dodano");
    }
  });
});

test.describe("szczegóły naboru", () => {
  test("z datą pokazują pozycję „W Grantoo od” z opisem w dymku", async ({ page }) => {
    await page.goto("/calls/demo-eic-accelerator");
    const fact = page.getByTestId("call-imported-at");
    await expect(fact.locator("time")).toHaveText("12.12.2026, 14:05");
    await expect(fact.locator("time")).toHaveAttribute("datetime", "2026-12-12T13:05:00Z");
    await expect(page.getByTestId("call-detail").locator("dt", { hasText: "W Grantoo od" })).toBeVisible();

    const info = fact.getByRole("button", { name: "Co oznacza ta data" });
    await info.hover();
    await expect(page.getByRole("tooltip").filter({ visible: true })).toContainText(
      "To nie jest data ogłoszenia naboru przez instytucję.",
    );
  });

  test("bez daty nie mają pozycji „W Grantoo od”", async ({ page }) => {
    for (const id of ["demo-eurogranty", "demo-o-cei"]) {
      await page.goto(`/calls/${id}`);
      await expect(page.getByTestId("call-detail")).toBeVisible();
      await expect(page.getByTestId("call-imported-at")).toHaveCount(0);
      await expect(page.getByText("W Grantoo od")).toHaveCount(0);
    }
  });
});
