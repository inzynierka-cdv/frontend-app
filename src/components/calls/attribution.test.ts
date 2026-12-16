import { describe, expect, it } from "vitest";
import { needsCommissionAttribution } from "./attribution";

describe("needsCommissionAttribution", () => {
  it("credits the Commission when SEDIA is among the sources", () => {
    expect(needsCommissionAttribution(["sedia"])).toBe(true);
    expect(needsCommissionAttribution(["portal", "sedia"])).toBe(true);
  });

  it("leaves other sources alone", () => {
    expect(needsCommissionAttribution([])).toBe(false);
    expect(needsCommissionAttribution(["portal", "govpl", "xlsx"])).toBe(false);
  });
});
