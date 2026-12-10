import { expect, test } from "@playwright/test";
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

test.beforeAll(async ({ request }) => {
  const ok = await request
    .get("http://localhost:8080/health")
    .then((res) => res.ok())
    .catch(() => false);
  test.skip(!ok, "Backend nie działa na localhost:8080");
});

test.beforeEach(async ({ page }) => {
  await page.route("**/companies/me", (route) => {
    if (route.request().method() === "PUT") {
      return route.fulfill({ json: { ...route.request().postDataJSON(), sizeCategory: "SMALL" } });
    }
    if (route.request().method() === "DELETE") {
      return route.fulfill({ status: 204, body: "" });
    }
    return route.fulfill({
      status: 404,
      json: { detail: { code: "profile_not_found", message: "Nie zapisano jeszcze firmy" } },
    });
  });
  await signUpAndLogIn(page);
  await page.getByRole("navigation").getByRole("link", { name: "Dodaj firmę", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dodaj firmę" })).toBeVisible();
});

test("wyszukanie po NIP uzupełnia dane, a zapis pokazuje potwierdzenie", async ({ page }) => {
  const lookups: string[] = [];
  await page.route("**/companies/lookup**", (route) => {
    lookups.push(new URL(route.request().url()).searchParams.get("identifier") ?? "");
    return route.fulfill({ json: registryEntry });
  });

  await page.getByLabel("NIP lub REGON").fill("123-456-32-18");
  await page.getByRole("button", { name: "Pobierz dane" }).click();

  await expect(page.getByLabel("Nazwa")).toHaveValue(registryEntry.name);
  expect(lookups).toEqual(["1234563218"]);
  await expect(page.getByLabel("NIP", { exact: true })).toHaveValue("1234563218");
  await expect(page.getByLabel("REGON", { exact: true })).toHaveValue("123456785");
  await expect(page.getByLabel("Forma prawna")).toHaveValue("SP_ZOO");
  await expect(page.getByLabel("Ulica i numer")).toHaveValue("ul. Testowa 12/3");
  await expect(page.getByLabel("Kod pocztowy")).toHaveValue("00-950");
  await expect(page.getByLabel("Województwo")).toHaveValue("mazowieckie");
  await expect(page.getByLabel("Główne PKD")).toHaveValue("62.01.Z");
  // The profile the registry's PKD suggest is ticked; the user can add another one
  await expect(page.getByLabel("IT, oprogramowanie i telekomunikacja")).toBeChecked();
  await expect(page.getByLabel("Handel")).not.toBeChecked();
  await page.getByLabel("Badania naukowe i prace rozwojowe").check();

  await expect(page.getByText("uzupełnij trzy pola powyżej")).toBeVisible();
  await page.getByLabel("Zatrudnienie").fill("12");
  await page.getByLabel("Roczny obrót").fill("1500000");
  await page.getByLabel("Suma bilansowa", { exact: true }).fill("900000");
  await page.getByLabel("Obrót, rok wcześniejszy").fill("1200000");
  await page.getByLabel("Suma bilansowa, rok wcześniejszy").fill("800000");
  await expect(page.getByText("1 500 000 EUR")).toBeVisible();
  await expect(page.getByText("Małe przedsiębiorstwo")).toBeVisible();

  await page.getByRole("button", { name: "Zapisz firmę" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Moja firma" })).toBeVisible();
  await expect(page.getByRole("navigation").getByRole("link", { name: "Moja firma", exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: registryEntry.name })).toBeVisible();
  await expect(page.getByText("IT, oprogramowanie i telekomunikacja")).toBeVisible();
  await expect(page.getByText("Badania naukowe i prace rozwojowe")).toBeVisible();
});

test("wyszukanie po REGON też uzupełnia dane", async ({ page }) => {
  await page.route("**/companies/lookup**", (route) => route.fulfill({ json: registryEntry }));

  await page.getByLabel("NIP lub REGON").fill("123456785");
  await page.getByLabel("NIP lub REGON").press("Enter");

  await expect(page.getByLabel("Nazwa")).toHaveValue(registryEntry.name);
  await expect(page.getByLabel("NIP", { exact: true })).toHaveValue("1234563218");
});

test("pusty zapis pokazuje błędy przy polach", async ({ page }) => {
  await page.getByRole("button", { name: /wpiszę ręcznie/ }).click();
  await page.getByRole("button", { name: "Zapisz firmę" }).click();

  await expect(page.getByText("Podaj nazwę")).toBeVisible();
  await expect(page.getByText("NIP to 10 cyfr, bez kresek")).toBeVisible();
  await expect(page.getByText("Wybierz formę prawną")).toBeVisible();
  await expect(page.getByText("Format 00-000")).toBeVisible();
  await expect(page.getByText("Wybierz województwo")).toBeVisible();
  await expect(page.getByText("Podaj liczbę")).toHaveCount(5);
  await expect(page.getByLabel("Nazwa")).toBeFocused();
  await expect(page.getByText("Zapisano firmę")).toHaveCount(0);
});

test("za krótki numer zatrzymuje wyszukiwanie przed wysłaniem", async ({ page }) => {
  let called = false;
  await page.route("**/companies/lookup**", (route) => {
    called = true;
    return route.fulfill({ json: registryEntry });
  });

  await page.getByLabel("NIP lub REGON").fill("12345");
  await page.getByRole("button", { name: "Pobierz dane" }).click();

  await expect(page.getByText("Podaj NIP (10 cyfr) lub REGON (9 albo 14 cyfr)")).toBeVisible();
  expect(called).toBe(false);
});

test("NIP z błędną sumą kontrolną zatrzymuje wyszukiwanie przed wysłaniem", async ({ page }) => {
  let called = false;
  await page.route("**/companies/lookup**", (route) => {
    called = true;
    return route.fulfill({ json: registryEntry });
  });

  await page.getByLabel("NIP lub REGON").fill("1234567890");
  await page.getByRole("button", { name: "Pobierz dane" }).click();

  await expect(page.getByText("Ten numer nie jest poprawnym NIP ani REGON. Sprawdź cyfry.")).toBeVisible();
  expect(called).toBe(false);
});

test("firma spoza rejestrów pokazuje komunikat i pozwala wpisać dane ręcznie", async ({ page }) => {
  await page.route("**/companies/lookup**", (route) =>
    route.fulfill({
      status: 404,
      json: { detail: { code: "company_not_found", message: "Company not found in registries" } },
    }),
  );

  await page.getByLabel("NIP lub REGON").fill("1234563218");
  await page.getByRole("button", { name: "Pobierz dane" }).click();

  const alert = page.getByRole("alert").filter({ hasText: "Nie udało się pobrać danych" });
  await expect(alert).toContainText("Nie znaleźliśmy firmy o tym numerze w rejestrach.");
  await expect(alert).not.toContainText("HTTP");

  await alert.getByRole("button", { name: "Wpisz dane ręcznie" }).click();
  await expect(page.getByLabel("NIP", { exact: true })).toHaveValue("1234563218");
});
