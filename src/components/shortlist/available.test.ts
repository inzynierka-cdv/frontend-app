import { describe, expect, it } from "vitest";
import type { ShortlistItem } from "@/lib/schemas/shortlist";
import { splitByAvailability, unavailableMessage } from "./available";

const item = (callId: string): ShortlistItem => ({
  callId,
  status: "SAVED",
  starred: false,
  updatedAt: "2026-12-01T10:00:00.000Z",
});

describe("splitByAvailability", () => {
  it("rozdziela pozycje na te z istniejącym naborem i pozostałe", () => {
    const result = splitByAvailability([item("1"), item("999"), item("2")], new Set(["1", "2"]));
    expect(result.available.map((i) => i.callId)).toEqual(["1", "2"]);
    expect(result.missing.map((i) => i.callId)).toEqual(["999"]);
  });
});

describe("unavailableMessage", () => {
  it.each([
    [1, "1 zapisany nabór nie jest już dostępny"],
    [2, "2 zapisane nabory nie są już dostępne"],
    [4, "4 zapisane nabory nie są już dostępne"],
    [5, "5 zapisanych naborów nie jest już dostępnych"],
    [12, "12 zapisanych naborów nie jest już dostępnych"],
    [22, "22 zapisane nabory nie są już dostępne"],
    [25, "25 zapisanych naborów nie jest już dostępnych"],
  ])("%i", (n, text) => {
    expect(unavailableMessage(n)).toBe(text);
  });
});
