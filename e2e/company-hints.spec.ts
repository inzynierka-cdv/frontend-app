import { expect, test, type Page } from "@playwright/test";
import { signUpAndLogIn } from "./session";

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

async function expectToggles(page: Page, subject: string, text: string) {
  const button = why(page, subject);
  const panel = page.getByText(text, { exact: true });
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toBeHidden();
  for (const open of [true, false, true]) {
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", String(open));
    if (open) await expect(panel).toBeVisible();
    else await expect(panel).toBeHidden();
  }
}

test.describe("desktop", () => {
  test.beforeEach(async ({ page, request }) => {
    test.skip(!(await backendUp(request)), "Backend nie działa na localhost:8080");
    await openCompanyForm(page, { mobile: false });
  });

  test("przypis przy polu otwiera się, zamyka i otwiera ponownie kliknięciem", async ({ page }) => {
    await expectToggles(
      page,
      "Zatrudnienie",
      "Od liczby pracowników zależy, czy firma jest mikro (do 9 osób), mała (do 49) czy średnia (do 249).",
    );
    await expect(why(page, "Roczny obrót")).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByText(/^Wielkość firmy liczymy z zatrudnienia/)).toBeHidden();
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

  test("przypis działa z klawiatury: Enter i Spacja w obie strony", async ({ page }) => {
    const button = why(page, "Roczny obrót");
    const panel = page.getByText(
      "Wielkość firmy liczymy z zatrudnienia oraz obrotu albo sumy bilansowej – wystarczy, że jedno z dwóch mieści się w limicie.",
      { exact: true },
    );
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(panel).toBeVisible();
    await page.keyboard.press("Space");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(panel).toBeVisible();
    await page.keyboard.press("Space");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();
  });

  test("ⓘ są tylko przy polach, o które pytamy z nowym wyjaśnieniem, a etykiety trafiają tylko w pola", async ({
    page,
  }) => {
    await page.getByLabel(linkedLabel, { exact: true }).check();
    await expect(page.getByRole("button", { name: /^Dlaczego pytamy: / })).toHaveCount(fieldsWithWhy.length + 1);
    await expect(page.locator("form label button")).toHaveCount(0);
    for (const subject of ["Nazwa", "NIP", "REGON", "KRS (puste dla JDG)", "Ulica i numer"]) {
      await expect(why(page, subject)).toHaveCount(0);
    }
    for (const label of fieldsWithWhy) {
      const field = page.getByLabel(label, { exact: label === "Suma bilansowa" });
      await expect(field).toHaveCount(1);
      expect(await field.evaluate((el) => el.tagName)).toMatch(/^(INPUT|SELECT)$/);
    }
  });

  test("ⓘ przy udziałach nie przełącza checkboksa, a etykieta dalej go przełącza", async ({ page }) => {
    const checkbox = page.getByRole("checkbox", { name: linkedLabel, exact: true });
    await expect(checkbox).not.toBeChecked();
    await expectToggles(
      page,
      linkedLabel,
      "Przy udziałach ponad 25% do Twoich pracowników i obrotów dolicza się dane firm powiązanych – w całości albo proporcjonalnie do udziału – więc wielkość firmy może się zmienić.",
    );
    await expect(checkbox).not.toBeChecked();

    await page.getByText(linkedLabel, { exact: true }).click();
    await expect(checkbox).toBeChecked();
    await expectToggles(
      page,
      "Kto ma ponad 25%",
      "Wpisz nazwę i udział, np. „ABC sp. z o.o. – 40%”. Na razie nie przeliczamy tego automatycznie – oznaczymy wielkość firmy jako niepewną, a te dane przydadzą się we wniosku.",
    );
    await page.getByText(linkedLabel, { exact: true }).click();
    await expect(checkbox).not.toBeChecked();
    await page.getByText(linkedLabel, { exact: true }).click();
    await expect(checkbox).toBeChecked();
  });

  test("„Pobierz dane” zostaje przy polu NIP lub REGON przy zamkniętym i otwartym przypisie", async ({ page }) => {
    const input = page.getByLabel("NIP lub REGON");
    const button = page.getByRole("button", { name: "Pobierz dane" });
    const bottoms = async () => {
      const [a, b] = [await input.boundingBox(), await button.boundingBox()];
      return Math.abs(a!.y + a!.height - (b!.y + b!.height));
    };
    expect(await bottoms()).toBeLessThan(1);
    await why(page, "NIP lub REGON").click();
    await expect(page.getByText(/^Po tym numerze pobierzemy nazwę/)).toBeVisible();
    expect(await bottoms()).toBeLessThan(1);
    await why(page, "NIP lub REGON").click();
    await expect(page.getByText(/^Po tym numerze pobierzemy nazwę/)).toBeHidden();
    expect(await bottoms()).toBeLessThan(1);
  });

  test("„Pobierz dane” zostaje przy polu także z błędem i otwartym przypisem", async ({ page }) => {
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
    await why(page, "NIP lub REGON").click();
    await expect(page.getByText(/^Po tym numerze pobierzemy nazwę/)).toBeVisible();
    expect(await tops()).toBeLessThan(1);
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

  test("przypisy otwierają się i zamykają w obie strony", async ({ page }) => {
    await expectToggles(
      page,
      "Suma bilansowa",
      "Gdy obrót przekracza limit, firma może się zmieścić sumą bilansową – dlatego pytamy o obie.",
    );
    const checkbox = page.getByRole("checkbox", { name: linkedLabel, exact: true });
    await expectToggles(
      page,
      linkedLabel,
      "Przy udziałach ponad 25% do Twoich pracowników i obrotów dolicza się dane firm powiązanych – w całości albo proporcjonalnie do udziału – więc wielkość firmy może się zmienić.",
    );
    await expect(checkbox).not.toBeChecked();
  });

  test("ⓘ mają obszar dotyku około 44×44 px", async ({ page }) => {
    await page.getByLabel(linkedLabel, { exact: true }).check();
    await expectHitAreas(page, 44);
    await expect(page.locator("form label button")).toHaveCount(0);
  });
});

test("gość nie widzi formularza firmy ani przypisów", async ({ page }) => {
  await page.goto("/onboarding/company");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Logowanie" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Dlaczego pytamy/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Dodaj firmę", exact: true })).toHaveCount(0);
});
