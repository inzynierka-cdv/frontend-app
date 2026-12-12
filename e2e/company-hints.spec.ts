import { expect, test, type Page } from "@playwright/test";
import { signUpAndLogIn } from "./session";
import {
  expectArrowOver,
  expectOnScreenAndOnTop,
  horizontal,
  moveFromTriggerOntoTooltip,
  tooltipOf,
  watchHidden,
} from "./tooltip";

const registryEntry = {
  name: "Przykładowa Firma Testowa Sp. z o.o.",
  nip: "1234563218",
  regon: "123456785",
  krs: "0000999999",
  legal_form: "SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ",
  vat_status: "Czynny",
  status: "AKTYWNY",
  address: {
    street: "ul. Testowa",
    house_number: "12",
    apartment_number: "3",
    postal_code: "00-950",
    city: "Warszawa",
    voivodeship: "MAZOWIECKIE",
  },
  pkd: [{ code: "62.01.Z", description: "Działalność związana z oprogramowaniem", primary: true }],
  sources: ["test"],
  fetched_at: "2026-12-03T10:00:00Z",
  activity_profiles: ["IT"],
};

const linkedLabel = "Ktoś ma ponad 25% udziałów w mojej firmie albo moja firma w innej";

const fieldsWithWhy = [
  "NIP lub REGON",
  "Forma prawna",
  "Data rozpoczęcia działalności",
  "Województwo",
  "Główne PKD",
  "Zatrudnienie",
  "Roczny obrót",
  "Suma bilansowa",
  "Obrót, rok wcześniejszy",
  "Kto ma ponad 25%",
];

const why = (page: Page, subject: string) =>
  page.getByRole("button", { name: `Dlaczego pytamy: ${subject}`, exact: true });

async function backendUp(request: { get: (url: string) => Promise<{ ok: () => boolean }> }) {
  return request
    .get("http://localhost:8080/health")
    .then((res) => res.ok())
    .catch(() => false);
}

async function openCompanyForm(page: Page, { mobile }: { mobile: boolean }) {
  await page.route("**/companies/me", (route) =>
    route.request().method() === "GET"
      ? route.fulfill({
          status: 404,
          json: { detail: { code: "profile_not_found", message: "Nie zapisano jeszcze firmy" } },
        })
      : route.fallback(),
  );
  await page.route("**/companies/lookup**", (route) => route.fulfill({ json: registryEntry }));
  await signUpAndLogIn(page);
  if (mobile) await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("navigation").getByRole("link", { name: "Dodaj firmę", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dodaj firmę" })).toBeVisible();
  await page.getByLabel("NIP lub REGON").fill("1234563218");
  await page.getByRole("button", { name: "Pobierz dane" }).click();
  await expect(page.getByLabel("Nazwa")).toHaveValue(registryEntry.name);
}

const texts = {
  nip: "Po tym numerze pobierzemy nazwę, adres i PKD z CEIDG lub KRS, więc nie trzeba ich przepisywać.",
  employees:
    "Od liczby pracowników zależy, czy firma jest mikro (do 9 osób), mała (do 49) czy średnia (do 249).",
  turnover:
    "Wielkość firmy liczymy z zatrudnienia oraz obrotu albo sumy bilansowej – wystarczy, że jedno z dwóch mieści się w limicie.",
  balance: "Gdy obrót przekracza limit, firma może się zmieścić sumą bilansową – dlatego pytamy o obie.",
  linked:
    "Przy udziałach ponad 25% do Twoich pracowników i obrotów dolicza się dane firm powiązanych – w całości albo proporcjonalnie do udziału – więc wielkość firmy może się zmienić.",
};

function controlBoxes(page: Page) {
  return page.locator("form input, form select, form button").evaluateAll((els) =>
    els
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)
      .map((r) => [r.x + scrollX, r.y + scrollY, r.width, r.height].map(Math.round)),
  );
}

test.describe("desktop", () => {
  test.beforeEach(async ({ page, request }) => {
    test.skip(!(await backendUp(request)), "Backend nie działa na localhost:8080");
    await openCompanyForm(page, { mobile: false });
  });

  test("najechanie na ⓘ pokazuje dymek dopiero po 1 s, a zjechanie go chowa", async ({ page }) => {
    const button = why(page, "Zatrudnienie");
    const bubble = await tooltipOf(button);
    await expect(bubble).toHaveText(texts.employees);
    await expect(bubble).toBeHidden();
    await expect(button).toHaveAccessibleDescription(texts.employees);

    await button.hover();
    await page.waitForTimeout(700);
    await expect(bubble).toBeHidden();
    await expect(bubble).toBeVisible({ timeout: 1000 });
    await expect(page.getByRole("tooltip", { name: texts.employees })).toBeVisible();

    await page.mouse.move(0, 0);
    await expect(bubble).toBeHidden();
  });

  test("krótkie przejechanie nad ⓘ nie pokazuje dymka", async ({ page }) => {
    const button = why(page, "Roczny obrót");
    const bubble = await tooltipOf(button);
    await button.hover();
    await page.waitForTimeout(500);
    await page.mouse.move(0, 0);
    await page.waitForTimeout(1000);
    await expect(bubble).toBeHidden();
  });

  test("dymek nie miga przy przejściu z ⓘ na dymek i znika po zjechaniu z niego", async ({ page }) => {
    const button = why(page, "Roczny obrót");
    const bubble = await tooltipOf(button);
    await button.hover();
    await expect(bubble).toBeVisible();
    const changes = await watchHidden(bubble);
    await moveFromTriggerOntoTooltip(page, button, bubble);
    await page.waitForTimeout(300);
    await expect(bubble).toBeVisible();
    expect(await changes()).toBe(0);

    await page.mouse.move(0, 0);
    await expect(bubble).toBeHidden();
  });

  test("dymek leży nad interfejsem: nie przesuwa pól i mieści się na ekranie", async ({ page }) => {
    await page.getByLabel(linkedLabel, { exact: true }).check();
    const before = await controlBoxes(page);
    for (const subject of ["NIP lub REGON", "Zatrudnienie", "Kto ma ponad 25%"]) {
      const button = why(page, subject);
      const bubble = await tooltipOf(button);
      await button.hover();
      await expect(bubble).toBeVisible();
      await expect(bubble).toHaveCSS("position", "fixed");
      await expectOnScreenAndOnTop(page, bubble);
      expect(await controlBoxes(page)).toEqual(before);
      await page.mouse.move(0, 0);
      await expect(bubble).toBeHidden();
    }
  });

  test("strzałka dymka wskazuje środek ⓘ nad i pod ikoną, także przy udziałach", async ({ page }) => {
    await page.locator("form").first().evaluate((form) => {
      form.style.paddingBottom = "100vh";
    });
    for (const subject of ["Główne PKD", linkedLabel]) {
      const button = why(page, subject);
      const bubble = await tooltipOf(button);
      for (const side of ["above", "below"]) {
        await button.evaluate((el, side) => {
          el.scrollIntoView({ block: side === "above" ? "center" : "start" });
          (el as HTMLElement).focus({ preventScroll: true });
        }, side);
        await expect(bubble).toBeVisible();
        await expect(bubble).toHaveAttribute("data-side", side);
        await expectArrowOver(bubble, button.locator("svg"));
        await button.blur();
        await expect(bubble).toBeHidden();
      }
    }
  });

  test("„Pobierz dane” zostaje przy polu także z błędem i otwartym dymkiem", async ({ page }) => {
    const input = page.getByLabel("NIP lub REGON");
    const button = page.getByRole("button", { name: "Pobierz dane" });
    const tops = async () => {
      const [a, b] = [await input.boundingBox(), await button.boundingBox()];
      return Math.abs(a!.y - b!.y);
    };
    await input.fill("12345");
    await button.click();
    await expect(page.getByText("Podaj NIP (10 cyfr) lub REGON (9 albo 14 cyfr)")).toBeVisible();
    expect(await tops()).toBeLessThan(1);
    const info = why(page, "NIP lub REGON");
    await info.hover();
    await expect(await tooltipOf(info)).toBeVisible();
    expect(await tops()).toBeLessThan(1);
  });

  test("fokus z klawiatury pokazuje dymek, Escape go chowa", async ({ page }) => {
    const button = why(page, "Roczny obrót");
    const bubble = await tooltipOf(button);
    await page.getByLabel("Zatrudnienie").focus();
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    await expect(bubble).toBeVisible({ timeout: 500 });
    await expect(bubble).toHaveText(texts.turnover);

    await page.keyboard.press("Escape");
    await expect(bubble).toBeHidden();
    await expect(button).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(bubble).toBeHidden();
    await page.keyboard.press("Tab");
    await expect(bubble).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(bubble).toBeHidden();
  });

  test("fokus z klawiatury obrysowuje tylko kółko ikony, a nie cały obszar dotyku", async ({ page }) => {
    const button = why(page, "Roczny obrót");
    await page.getByLabel("Zatrudnienie").focus();
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    const styles = await button.evaluate((el) => ({
      button: getComputedStyle(el).outlineStyle,
      circle: getComputedStyle(el.firstElementChild!).outlineStyle,
    }));
    expect(styles).toEqual({ button: "none", circle: "solid" });
  });

  test("ⓘ są tylko przy polach, o które pytamy z nowym wyjaśnieniem, a etykiety trafiają tylko w pola", async ({
    page,
  }) => {
    await page.getByLabel(linkedLabel, { exact: true }).check();
    await expect(page.getByRole("button", { name: /^Dlaczego pytamy: / })).toHaveCount(fieldsWithWhy.length + 1);
    await expect(page.locator("form label button")).toHaveCount(0);
    await expect(page.locator("form label [role=tooltip]")).toHaveCount(0);
    for (const subject of ["Nazwa", "NIP", "REGON", "KRS (puste dla JDG)", "Ulica i numer"]) {
      await expect(why(page, subject)).toHaveCount(0);
    }
    for (const label of [...fieldsWithWhy, linkedLabel]) {
      const field = page.getByLabel(label, { exact: label === "Suma bilansowa" || label === linkedLabel });
      await expect(field).toHaveCount(1);
      expect(await field.evaluate((el) => el.tagName)).toMatch(/^(INPUT|SELECT)$/);
    }
  });

  test("ⓘ przy udziałach pokazuje dymek, nie przełączając checkboksa, a etykieta dalej go przełącza", async ({
    page,
  }) => {
    const checkbox = page.getByRole("checkbox", { name: linkedLabel, exact: true });
    const button = why(page, linkedLabel);
    const bubble = await tooltipOf(button);
    await expect(checkbox).not.toBeChecked();
    await button.click();
    await expect(bubble).toBeVisible();
    await expect(bubble).toHaveText(texts.linked);
    await expect(checkbox).not.toBeChecked();

    await page.getByText(linkedLabel, { exact: true }).click();
    await expect(checkbox).toBeChecked();
    await expect(bubble).toBeHidden();
    await page.getByText(linkedLabel, { exact: true }).click();
    await expect(checkbox).not.toBeChecked();
  });

  test("ⓘ mają obszar dotyku co najmniej 24×24 px przy ikonie 16 px", async ({ page }) => {
    await page.getByLabel(linkedLabel, { exact: true }).check();
    await expectHitAreas(page, 24);
  });

  test("opisy sekcji mówią, po co są dane", async ({ page }) => {
    await expect(
      page.getByText(
        "Województwo, PKD i data rozpoczęcia wpływają na to, które nabory Ci pokażemy. Reszta to dane do wniosku.",
      ),
    ).toBeVisible();
    await expect(page.getByText("Od wielkości firmy zależy, do których naborów możesz się zgłosić.")).toBeVisible();
  });
});

async function expectHitAreas(page: Page, min: number) {
  const buttons = await page.getByRole("button", { name: /^Dlaczego pytamy: / }).all();
  expect(buttons.length).toBe(fieldsWithWhy.length + 1);
  for (const button of buttons) {
    const box = (await button.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(min);
    expect(box.height).toBeGreaterThanOrEqual(min);
    const icon = (await button.locator("svg").boundingBox())!;
    expect(icon.width).toBe(16);
    expect(icon.height).toBe(16);
  }
}

test.describe("telefon", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test.beforeEach(async ({ page, request }) => {
    test.skip(!(await backendUp(request)), "Backend nie działa na localhost:8080");
    await openCompanyForm(page, { mobile: true });
  });

  test("dotknięcie ⓘ pokazuje dymek, kolejne go chowa, dotknięcie obok też chowa", async ({ page }) => {
    const button = why(page, "Suma bilansowa");
    const bubble = await tooltipOf(button);
    const before = await controlBoxes(page);
    for (const visible of [true, false, true]) {
      await button.tap();
      if (visible) await expect(bubble).toBeVisible({ timeout: 500 });
      else await expect(bubble).toBeHidden();
    }
    await expect(bubble).toHaveText(texts.balance);
    await expectOnScreenAndOnTop(page, bubble);
    expect(await controlBoxes(page)).toEqual(before);

    await page.getByRole("heading", { level: 1, name: "Dodaj firmę" }).tap();
    await expect(bubble).toBeHidden();
  });

  test("dotknięcie ⓘ przy udziałach nie przełącza checkboksa", async ({ page }) => {
    const checkbox = page.getByRole("checkbox", { name: linkedLabel, exact: true });
    const button = why(page, linkedLabel);
    const bubble = await tooltipOf(button);
    await button.tap();
    await expect(bubble).toBeVisible();
    await expect(checkbox).not.toBeChecked();
    await button.tap();
    await expect(bubble).toBeHidden();
    await expect(checkbox).not.toBeChecked();
  });

  test("ⓘ mają obszar dotyku około 44×44 px", async ({ page }) => {
    await page.getByLabel(linkedLabel, { exact: true }).check();
    await expectHitAreas(page, 44);
    await expect(page.locator("form label button")).toHaveCount(0);
  });
});

test.describe("telefon 320 px", () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });

  test.beforeEach(async ({ page, request }) => {
    test.skip(!(await backendUp(request)), "Backend nie działa na localhost:8080");
    await openCompanyForm(page, { mobile: true });
  });

  test("każdy dymek mieści się na ekranie, leży na wierzchu i nie przesuwa pól", async ({ page }) => {
    await page.getByLabel(linkedLabel, { exact: true }).check();
    const buttons = await page.getByRole("button", { name: /^Dlaczego pytamy: / }).all();
    expect(buttons.length).toBe(fieldsWithWhy.length + 1);
    const before = await controlBoxes(page);
    for (const button of buttons) {
      const bubble = await tooltipOf(button);
      await button.tap();
      await expect(bubble).toBeVisible();
      await expectOnScreenAndOnTop(page, bubble);
      expect(await controlBoxes(page)).toEqual(before);
      await button.tap();
      await expect(bubble).toBeHidden();
    }
  });

  test("strzałka wskazuje środek ⓘ także w dymku przesuniętym przy krawędzi ekranu", async ({ page }) => {
    await page.getByLabel(linkedLabel, { exact: true }).check();
    const buttons = await page.getByRole("button", { name: /^Dlaczego pytamy: / }).all();
    let shifted = 0;
    for (const button of buttons) {
      const bubble = await tooltipOf(button);
      await button.tap();
      await expect(bubble).toBeVisible();
      const icon = button.locator("svg");
      await expectArrowOver(bubble, icon);
      if (Math.abs((await horizontal(bubble)).center - (await horizontal(icon)).center) > 1) shifted++;
      await button.tap();
      await expect(bubble).toBeHidden();
    }
    expect(shifted).toBeGreaterThan(0);
  });
});

test("gość nie widzi formularza firmy ani przypisów", async ({ page }) => {
  await page.goto("/onboarding/company");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Logowanie" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Dlaczego pytamy/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Dodaj firmę", exact: true })).toHaveCount(0);
});
