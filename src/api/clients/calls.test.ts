import { afterEach, describe, expect, it, vi } from "vitest";
import { callsApi } from "./calls";

const noFilters = { q: "", region: "", pkd: "", supportForm: "", eligibility: "" } as const;

const calls = [
  {
    id: "1",
    title: "Bon na cyfryzację – Mazowsze (przykład)",
    institution: "ARM",
    supportForm: "VOUCHER",
    amountMin: null,
    amountMax: 10000,
    currency: "PLN",
    deadline: "2026-12-01",
    regions: ["mazowieckie"],
    pkd: ["62.01"],
    url: "https://example.test/bon",
    eligibility: "MAYBE",
  },
  {
    id: "2",
    title: "Pożyczka na OZE",
    institution: "BGK",
    supportForm: "LOAN",
    amountMin: null,
    amountMax: null,
    currency: "PLN",
    deadline: "",
    regions: null,
    pkd: null,
    url: "",
    eligibility: "ELIGIBLE",
  },
];

function stubCalls() {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(calls), { status: 200 })),
  );
}

describe("wyszukiwanie naborów po tytule", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("pomija spacje na brzegach", async () => {
    stubCalls();
    const found = await callsApi.list({ ...noFilters, q: "  bon  " });
    expect(found.map((call) => call.title)).toEqual(["Bon na cyfryzację – Mazowsze (przykład)"]);
  });

  it("same spacje nie filtrują listy", async () => {
    stubCalls();
    const found = await callsApi.list({ ...noFilters, q: "   " });
    expect(found).toHaveLength(2);
  });

  it("nabór ogólnopolski zostaje przy filtrze regionu", async () => {
    stubCalls();
    const found = await callsApi.list({ ...noFilters, region: "mazowieckie" });
    expect(found.map((call) => call.id)).toEqual(["1", "2"]);
  });
});
