import { describe, expect, it } from "vitest";
import { callsApi } from "./calls";

const noFilters = { q: "", region: "", pkd: "", supportForm: "", eligibility: "" } as const;

describe("wyszukiwanie naborów po tytule", () => {
  it("pomija spacje na brzegach", async () => {
    const calls = await callsApi.list({ ...noFilters, q: "  bon  " });
    expect(calls.map((call) => call.title)).toEqual(["Bon na cyfryzację – Mazowsze (przykład)"]);
  });
  it("same spacje nie filtrują listy", async () => {
    const calls = await callsApi.list({ ...noFilters, q: "   " });
    expect(calls).toHaveLength(8);
  });
});
