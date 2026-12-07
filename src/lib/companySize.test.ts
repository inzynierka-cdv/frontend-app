import { describe, expect, it } from "vitest";
import { estimateSize } from "./companySize";

describe("estimateSize", () => {
  it("mikro: mniej niż 10 osób i obrót do 2 mln EUR", () => {
    expect(estimateSize(9, 1_000_000, 5_000_000)).toBe("MICRO");
  });

  it("wystarczy, że obrót albo bilans mieści się w limicie", () => {
    expect(estimateSize(5, 3_000_000, 1_500_000)).toBe("MICRO");
  });

  it("10 osób to już mała firma", () => {
    expect(estimateSize(10, 1_000_000, 1_000_000)).toBe("SMALL");
  });

  it("mała, gdy obrót i bilans przekraczają limit mikro", () => {
    expect(estimateSize(5, 3_000_000, 3_000_000)).toBe("SMALL");
  });

  it("średnia", () => {
    expect(estimateSize(120, 30_000_000, 30_000_000)).toBe("MEDIUM");
  });

  it("250 osób to duża firma", () => {
    expect(estimateSize(250, 1_000_000, 1_000_000)).toBe("LARGE");
  });

  it("duża, gdy obrót i bilans przekraczają limity średniej", () => {
    expect(estimateSize(100, 60_000_000, 50_000_000)).toBe("LARGE");
  });
});