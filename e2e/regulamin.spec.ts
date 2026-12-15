import { expect, test, type Page } from "@playwright/test";
import calls from "./fixtures/calls.json";
import { mockBackend } from "./demo-backend";

const regulamin = "https://example.test/regulamin.pdf";

// A call whose facts the pipeline read from its regulamin
const call = {
  ...calls.data[0],
  id: "demo-regulamin",
  callCode: "FENG.01.01-IP.02-003/26",
  selectionMode: "competitive",
  beneficiaries: ["enterprise", "research_body"],
  costTypes: ["EQUIPMENT", "STAFF"],
  areas: [{ name: "Podregion krakowski", kind: "subregion", units: ["1206"] }],
  documents: [
    { role: "regulation", title: "Regulamin wyboru projektów", url: regulamin },
    { role: "criteria", title: null, url: "https://example.test/kryteria.pdf" },
  ],
  aiFields: { beneficiaries: "document" },
  eligibility: "NOT_ELIGIBLE",
  rules: [
    {
      code: "AREA",
      outcome: "FAIL",
      strictness: "hard",
      message: "Nabór jest tylko dla podregionu krakowskiego, a projekt jest w Warszawie.",
      evidence: "O dofinansowanie mogą ubiegać się projekty realizowane w podregionie krakowskim.",
      documentUrl: regulamin,
      fit: 0,
    },
    { code: "SIZE", outcome: "PASS", strictness: "hard", message: "Firma małe przedsiębiorstwo pasuje.", fit: 1 },
  ],
};

async function serveCall(page: Page) {
  await page.route("http://localhost:8080/calls/demo-regulamin", (route) => {
    const origin = route.request().headers()["origin"] ?? "http://localhost:3000";
    const cors = { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    return route.fulfill({ headers: cors, json: call });
  });
}

test.beforeEach(async ({ page }) => {
  await mockBackend(page);
});

test("szczegóły naboru pokazują fakty z regulaminu, dokumenty i cytat przy powodzie", async ({ page }) => {
  await serveCall(page);
  await page.goto("/calls/demo-regulamin");
  const detail = page.getByTestId("call-detail");

  await expect(detail.getByText("FENG.01.01-IP.02-003/26", { exact: true })).toBeVisible();
  await expect(detail.getByText("konkurencyjny", { exact: true })).toBeVisible();
  await expect(detail.getByText("przedsiębiorstwa, uczelnie i organizacje badawcze")).toBeVisible();
  await expect(detail.getByText("Maszyny, urządzenia i sprzęt, Wynagrodzenia personelu projektu")).toBeVisible();
  await expect(detail.getByText("Podregion krakowski (podregion)")).toBeVisible();

  const documents = page.getByTestId("call-documents");
  await expect(documents.getByRole("link", { name: /Regulamin: Regulamin wyboru projektów/ })).toHaveAttribute(
    "href",
    regulamin,
  );
  await expect(documents.getByRole("link", { name: /Kryteria wyboru projektów/ })).toBeVisible();

  const evidence = page.getByTestId("match-evidence");
  await expect(evidence).toHaveCount(1);
  await expect(evidence).toContainText("projekty realizowane w podregionie krakowskim");
  await expect(evidence.getByRole("link", { name: /Zobacz w regulaminie/ })).toHaveAttribute("href", regulamin);

  const mark = page.getByTestId("ai-mark").first();
  await mark.hover();
  await expect(page.getByRole("tooltip").filter({ visible: true })).toContainText("z regulaminu");
});

test("podpowiedzi z opisu trafiają do formularza dopiero po akceptacji", async ({ page }) => {
  await page.goto("/onboarding/preferences");
  await expect(page.getByRole("button", { name: "Zapisz preferencje" })).toBeVisible();

  const description = page.getByLabel("Czego dotyczy projekt? (opcjonalnie)");
  await description.fill("Krótko");
  await expect(page.getByRole("button", { name: "Podpowiedz z opisu" })).toBeDisabled();

  await description.fill("Zakup robota spawalniczego i oprogramowania do planowania produkcji w zakładzie.");
  await page.getByRole("button", { name: "Podpowiedz z opisu" }).click();
  const panel = page.getByTestId("project-suggestions");
  await expect(panel).toContainText("Maszyny, urządzenia i sprzęt");
  await expect(page.getByLabel("Maszyny, urządzenia i sprzęt")).not.toBeChecked();

  await panel.getByRole("button", { name: "Dodaj do formularza" }).click();
  await expect(panel).toHaveCount(0);
  await expect(page.getByLabel("Inwestycje (maszyny, budynki)")).toBeChecked();
  await expect(page.getByLabel("Badania i rozwój (B+R)")).toBeChecked(); // the user's own answer stays
  await expect(page.getByLabel("Maszyny, urządzenia i sprzęt")).toBeChecked();
  await expect(page.getByLabel("Oprogramowanie i usługi IT")).toBeChecked();
  await expect(page.getByLabel("KIS11: Automatyzacja i robotyka")).toBeChecked();
  await expect(page.getByLabel("Prace badawczo-rozwojowe (opcjonalnie)")).toHaveValue("NONE");
});

test("gmina projektu z rejestru TERYT trafia do zapisu", async ({ page }) => {
  await page.goto("/onboarding/preferences");
  await expect(page.getByTestId("teryt-chosen")).toHaveText("siedziba firmy");

  await page.getByLabel("Gmina realizacji projektu (opcjonalnie)").fill("Krak");
  await page.getByRole("button", { name: "Kraków – gmina miejska, pow. Kraków, małopolskie" }).click();
  await expect(page.getByTestId("teryt-chosen")).toHaveText("Kraków – gmina miejska, pow. Kraków, małopolskie");

  const saved = page.waitForRequest((r) => r.url().endsWith("/preferences/me") && r.method() === "PUT");
  await page.getByRole("button", { name: "Zapisz preferencje" }).click();
  const body = (await saved).postDataJSON();
  expect(body.projectTeryt).toBe("1261011");
  expect(body.farmer).toBe("UNKNOWN");

  await page.getByRole("button", { name: "Usuń" }).click();
  await expect(page.getByTestId("teryt-chosen")).toHaveText("siedziba firmy");
});

test("gmina siedziby w profilu firmy", async ({ page }) => {
  await page.goto("/onboarding/company");
  await page.getByRole("button", { name: "Edytuj" }).click();

  await page.getByLabel("Gmina siedziby").fill("Warsz");
  await page.getByRole("button", { name: /^Warszawa – gmina miejska/ }).click();

  const saved = page.waitForRequest((r) => r.url().endsWith("/companies/me") && r.method() === "PUT");
  await page.getByRole("button", { name: "Zapisz firmę" }).click();
  expect((await saved).postDataJSON().seatTeryt).toBe("1465011");
});
