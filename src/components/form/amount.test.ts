import { describe, expect, it } from "vitest";
import { formatInputAmount } from "./amount";

describe("formatInputAmount", () => {
  it("formatuje kwotę z separatorami tysięcy i walutą", () => {
    expect(formatInputAmount(8400000, "EUR")).toBe("8 400 000 EUR");
    expect(formatInputAmount(25000, "PLN")).toBe("25 000 PLN");
  });
  it("pomija kwoty, w których separator nic nie daje", () => {
    expect(formatInputAmount(9999, "PLN")).toBeNull();
  });
  it("pomija puste i błędne wartości", () => {
    expect(formatInputAmount(undefined, "PLN")).toBeNull();
    expect(formatInputAmount(Number.NaN, "EUR")).toBeNull();
  });
});
