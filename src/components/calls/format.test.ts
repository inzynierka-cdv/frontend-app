import { describe, expect, it } from "vitest";
import { formatAmount, formatDeadline } from "./format";

const norm = (s: string) => s.replace(/\s/g, " ");

describe("formatDeadline", () => {
  it("formatuje datę po polsku", () => {
    expect(formatDeadline("2026-12-15")).toBe("15 grudnia 2026");
    expect(formatDeadline("2027-01-05")).toBe("5 stycznia 2027");
  });
  it("zostawia nieznany format", () => {
    expect(formatDeadline("wkrótce")).toBe("wkrótce");
  });
});

describe("formatAmount", () => {
  it("bez kwoty", () => {
    expect(formatAmount({ amountMin: null, amountMax: null, currency: "PLN" })).toBe("kwota nieokreślona");
  });
  it("tylko minimum", () => {
    expect(norm(formatAmount({ amountMin: 200000, amountMax: null, currency: "PLN" }))).toBe("od 200 000 PLN");
  });
  it("tylko maksimum", () => {
    expect(norm(formatAmount({ amountMin: null, amountMax: 50000, currency: "PLN" }))).toBe("do 50 000 PLN");
  });
  it("zakres", () => {
    expect(norm(formatAmount({ amountMin: 200000, amountMax: 5000000, currency: "PLN" }))).toBe("200 000 – 5 000 000 PLN");
  });
  it("nie rozdziela kwoty i waluty przy zawijaniu", () => {
    expect(formatAmount({ amountMin: null, amountMax: 50000, currency: "EUR" })).toMatch(/\d EUR$/);
  });
});
