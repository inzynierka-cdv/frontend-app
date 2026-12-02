import { describe, expect, it } from "vitest";
import { applyShortlistChange } from "./shortlist";
import type { ShortlistItem } from "@/lib/schemas/shortlist";

const saved: ShortlistItem = {
  callId: "1",
  status: "SAVED",
  starred: true,
  updatedAt: "2026-12-01T10:00:00.000Z",
};

describe("applyShortlistChange", () => {
  it("dodaje nowy nabór jako zapisany, bez gwiazdki", () => {
    const result = applyShortlistChange([], "2", { status: "SAVED" });
    expect(result).toEqual([
      expect.objectContaining({ callId: "2", status: "SAVED", starred: false }),
    ]);
  });

  it("gwiazdka przy nowym naborze od razu go zapisuje", () => {
    const result = applyShortlistChange([], "2", { starred: true });
    expect(result[0]).toMatchObject({ status: "SAVED", starred: true });
  });

  it("zmiana statusu zostawia gwiazdkę", () => {
    const result = applyShortlistChange([saved], "1", { status: "LATER" });
    expect(result[0]).toMatchObject({ status: "LATER", starred: true });
  });

  it("null usuwa nabór z listy", () => {
    expect(applyShortlistChange([saved], "1", null)).toEqual([]);
  });

  it("nie rusza innych naborów", () => {
    const result = applyShortlistChange([saved], "2", { status: "SAVED" });
    expect(result).toHaveLength(2);
    expect(result).toContainEqual(saved);
  });
});