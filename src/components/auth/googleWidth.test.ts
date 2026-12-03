import { describe, expect, it } from "vitest";
import { googleButtonWidth } from "./googleWidth";

describe("googleButtonWidth", () => {
  it("dopasowuje przycisk do szerokości karty", () => {
    expect(googleButtonWidth(334)).toBe(334);
    expect(googleButtonWidth(292.8)).toBe(292);
  });
  it("trzyma się zakresu, który przyjmuje Google", () => {
    expect(googleButtonWidth(150)).toBe(200);
    expect(googleButtonWidth(640)).toBe(400);
  });
});
