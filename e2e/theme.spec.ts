import { expect, test, type Page } from "@playwright/test";

const canvas = { light: "rgb(241, 243, 247)", dark: "rgb(12, 13, 16)" };

function background(page: Page) {
  return page.evaluate(() => getComputedStyle(document.body).backgroundColor);
}

function browserBar(page: Page) {
  return page.evaluate(() => {
    const metas = [...document.querySelectorAll('meta[name="theme-color"]')];
    const active = metas.find((meta) => matchMedia(meta.getAttribute("media") ?? "all").matches);
    const probe = document.createElement("div");
    probe.style.color = active?.getAttribute("content") ?? "";
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return { tags: metas.length, color };
  });
}

function themeButton(page: Page, name: string) {
  return page.getByRole("group", { name: "Motyw" }).getByRole("button", { name, exact: true });
}

test("wybrany motyw nadpisuje systemowy i zostaje po przeładowaniu", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(themeButton(page, "System")).toHaveAttribute("aria-pressed", "true");
  expect(await background(page)).toBe(canvas.light);

  await themeButton(page, "Ciemny").click();
  await expect.poll(() => background(page)).toBe(canvas.dark);

  await page.reload();
  await expect(themeButton(page, "Ciemny")).toHaveAttribute("aria-pressed", "true");
  expect(await background(page)).toBe(canvas.dark);
  expect(await browserBar(page)).toEqual({ tags: 2, color: canvas.dark });

  await themeButton(page, "System").click();
  await expect.poll(() => background(page)).toBe(canvas.light);
  expect(await browserBar(page)).toEqual({ tags: 2, color: canvas.light });
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(() => background(page)).toBe(canvas.dark);
  expect(await browserBar(page)).toEqual({ tags: 2, color: canvas.dark });
});

test("jasny motyw działa także przy ciemnym systemie", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  expect(await background(page)).toBe(canvas.dark);

  await themeButton(page, "Jasny").click();
  await page.reload();
  await expect(themeButton(page, "Jasny")).toHaveAttribute("aria-pressed", "true");
  expect(await background(page)).toBe(canvas.light);
});

test("zapamiętany motyw jest ustawiony, zanim załaduje się React", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/");
  expect(await page.locator("html").getAttribute("data-theme")).toBe("dark");
  expect(await background(page)).toBe(canvas.dark);
});
