import { expect, test } from "@playwright/test";
import { signUpAndLogIn } from "./session";
import { expectArrowOver, moveFromTriggerOntoTooltip, tooltipOf, watchHidden } from "./tooltip";

test.beforeAll(async ({ request }) => {
  const ok = await request
    .get("http://localhost:8080/health")
    .then((res) => res.ok())
    .catch(() => false);
  test.skip(!ok, "Backend nie działa na localhost:8080");
});

test.beforeEach(async ({ page }) => {
  await signUpAndLogIn(page);
  await expect(page.getByTestId("call-card").first()).toBeVisible();
});

test("wyszukiwanie po tytule i czyszczenie filtra", async ({ page }) => {
  const title = (await page.getByTestId("call-card").first().locator("h2").innerText()).trim();
  const needle = title.slice(0, Math.min(18, title.length));

  const search = page.getByRole("textbox", { name: "Szukaj w tytule" });
  await search.fill(needle);
  await expect(page.getByTestId("call-card").first()).toContainText(needle);

  await search.fill("qqqq-brak-takiego-naboru");
  await expect(page.getByText("Brak naborów dla wybranych filtrów")).toBeVisible();

  await page.getByRole("button", { name: "Wyczyść filtry" }).click();
  await expect(page.getByTestId("call-card").first()).toBeVisible();
  await expect(search).toHaveValue("");
});

test("przycisk wniosku prowadzi do ścieżki dokumentów", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Zapisz" })).toHaveCount(0);
  await page.getByRole("link", { name: "Złóż wniosek" }).first().click();
  await expect(page).toHaveURL(/\/calls\/.+\/apply$/);
  await expect(page.getByRole("heading", { level: 1, name: "Wniosek" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Dalej" })).toBeVisible();
});

test("gwiazdka przy wartości z AI pokazuje tooltip", async ({ page }) => {
  const mark = page.getByTestId("ai-mark").first();
  test.skip((await mark.count()) === 0, "Żaden nabór na pierwszej stronie nie ma wartości z AI");

  const tooltip = page.getByRole("tooltip", { name: /AI/ }).filter({ visible: true });
  await mark.hover();
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText(/(wyodrębniła|oszacowała) AI|AI odczytała/);
  await expect(mark).toHaveAccessibleDescription(/AI/);

  await page.keyboard.press("Escape");
  await expect(tooltip).toHaveCount(0);

  await page.mouse.move(0, 0);
  await mark.focus();
  await expect(tooltip).toBeVisible();
});

test("gwiazdka AI dalej pokazuje dymek po krótkim najechaniu i kliknięciu, bez migania", async ({ page }) => {
  const mark = page.getByTestId("ai-mark").first();
  test.skip((await mark.count()) === 0, "Żaden nabór na pierwszej stronie nie ma wartości z AI");
  const bubble = await tooltipOf(mark);

  await mark.hover();
  await expect(bubble).toBeVisible({ timeout: 500 });
  const changes = await watchHidden(bubble);
  await moveFromTriggerOntoTooltip(page, mark, bubble);
  await page.waitForTimeout(300);
  await expect(bubble).toBeVisible();
  expect(await changes()).toBe(0);

  await page.mouse.move(0, 0);
  await expect(bubble).toBeHidden();

  await mark.click();
  await expect(bubble).toBeVisible();
  await mark.click();
  await expect(bubble).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(bubble).toBeHidden();
});

test("strzałka dymka gwiazdki AI wskazuje środek gwiazdki", async ({ page }) => {
  const mark = page.getByTestId("ai-mark").first();
  test.skip((await mark.count()) === 0, "Żaden nabór na pierwszej stronie nie ma wartości z AI");
  const bubble = await tooltipOf(mark);
  await mark.hover();
  await expect(bubble).toBeVisible();
  await expectArrowOver(bubble, mark);
});
