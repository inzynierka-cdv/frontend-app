import { afterEach, describe, expect, it, vi } from "vitest";
import { companiesApi } from "./companies";

const profile = {
  name: "Przykładowa Firma",
  nip: "1234563218",
  regon: "",
  krs: "",
  legalForm: "SP_ZOO" as const,
  street: "ul. Testowa 1",
  postalCode: "00-001",
  city: "Warszawa",
  voivodeship: "mazowieckie",
  pkdMain: "62.01.Z",
  startedOn: "",
  employees: 12,
  turnoverEur: 1,
  balanceSheetEur: 1,
  turnoverPrevEur: 1,
  balancePrevEur: 1,
  hasLinkedEnterprises: false,
  linkedEnterprisesNote: "",
  status: null,
  vatStatus: null,
  sources: [],
  fetchedAt: null,
  sizeCategory: "SMALL",
};

describe("zapis profilu firmy", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("wysyła profil na PUT /companies/me", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === "PUT") {
        return new Response(JSON.stringify({ ...JSON.parse(String(init.body)), sizeCategory: "SMALL" }), { status: 200 });
      }
      return new Response(JSON.stringify({ detail: { code: "profile_not_found" } }), { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    expect(await companiesApi.get()).toBeNull();
    const saved = await companiesApi.save(profile);
    expect(saved.name).toBe(profile.name);
    expect(String(fetchMock.mock.calls[1][0])).toContain("/companies/me");
    expect(fetchMock.mock.calls[1][1]?.method).toBe("PUT");
  });
});
