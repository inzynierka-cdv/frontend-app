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

function page(data: unknown[], number = 1, lastPage = 1) {
  return { data, page: number, perPage: 20, total: data.length, lastPage };
}

function stubFetch(respond: (url: URL) => unknown) {
  const fetch = vi.fn(async (input: URL | string) => {
    const url = new URL(input);
    return new Response(JSON.stringify(respond(url)), { status: 200 });
  });
  vi.stubGlobal("fetch", fetch);
  return () => fetch.mock.calls.map(([input]) => new URL(input));
}

describe("lista naborów z backendu", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("wysyła filtry i stronę jako parametry zapytania", async () => {
    const requests = stubFetch(() => page(calls, 2, 3));
    const found = await callsApi.list(
      { q: "  bon ", region: "mazowieckie", pkd: "62.01", supportForm: "VOUCHER", eligibility: "MAYBE" },
      2,
    );
    const params = Object.fromEntries(requests()[0].searchParams);
    expect(params).toEqual({
      q: "bon",
      region: "mazowieckie",
      pkd: "62.01",
      supportForm: "VOUCHER",
      eligibility: "MAYBE",
      page: "2",
      perPage: "20",
    });
    expect(found.lastPage).toBe(3);
    expect(found.data.map((call) => call.id)).toEqual(["1", "2"]);
  });

  it("puste filtry i same spacje nie trafiają do zapytania", async () => {
    const requests = stubFetch(() => page(calls));
    await callsApi.list({ ...noFilters, q: "   " });
    expect([...requests()[0].searchParams.keys()].sort()).toEqual(["page", "perPage"]);
  });

  it("all() zbiera wszystkie strony po kolei", async () => {
    const requests = stubFetch((url) => {
      const number = Number(url.searchParams.get("page"));
      return page([calls[number - 1] ?? calls[0]], number, 3);
    });
    const found = await callsApi.all();
    expect(found.map((call) => call.id)).toEqual(["1", "2", "1"]);
    expect(requests().map((url) => url.searchParams.get("page"))).toEqual(["1", "2", "3"]);
    expect(requests().every((url) => url.searchParams.get("perPage") === "100")).toBe(true);
  });

  it("all() przy jednej stronie pyta tylko raz", async () => {
    const requests = stubFetch(() => page(calls));
    expect(await callsApi.all()).toHaveLength(2);
    expect(requests()).toHaveLength(1);
  });
});
