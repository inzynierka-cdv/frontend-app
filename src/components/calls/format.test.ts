import { describe, expect, it } from "vitest";
import { formatAmount, formatBudget, formatDeadline, formatImportedAt, importedAgo, regionLabel } from "./format";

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

describe("formatBudget", () => {
  it("brak budżetu", () => {
    expect(formatBudget(null)).toBe("nie podano");
    expect(formatBudget(undefined)).toBe("nie podano");
  });
  it("miliony i miliardy skrótem", () => {
    expect(norm(formatBudget(350_000_000))).toBe("350 mln PLN");
    expect(norm(formatBudget(1_250_000_000))).toBe("1,3 mld PLN");
  });
  it("mniejsze kwoty w całości", () => {
    expect(norm(formatBudget(154_384))).toBe("154 384 PLN");
  });
});

describe("regionLabel", () => {
  it("odróżnia brak danych od całej Polski", () => {
    expect(regionLabel(null)).toBe("nie podano");
    expect(regionLabel(["country"])).toBe("cała Polska");
    expect(regionLabel(["eu"])).toBe("Unia Europejska");
  });
});

describe("formatImportedAt", () => {
  it("pokazuje datę i godzinę w strefie Europe/Warsaw zimą", () => {
    expect(formatImportedAt("2026-12-12T13:05:00Z")).toBe("12.12.2026, 14:05");
  });
  it("uwzględnia czas letni", () => {
    expect(formatImportedAt("2026-07-01T08:00:00Z")).toBe("01.07.2026, 10:00");
  });
  it("przelicza przesunięcie podane w dacie", () => {
    expect(formatImportedAt("2026-12-12T13:05:00+00:00")).toBe("12.12.2026, 14:05");
  });
  it("po 23:00 UTC zimą to już następny dzień w Warszawie", () => {
    expect(formatImportedAt("2026-12-14T23:30:00Z")).toBe("15.12.2026, 00:30");
  });
  it("bez daty albo z niepoprawną datą nic nie zwraca", () => {
    expect(formatImportedAt(null)).toBeNull();
    expect(formatImportedAt(undefined)).toBeNull();
    expect(formatImportedAt("")).toBeNull();
    expect(formatImportedAt("wczoraj")).toBeNull();
  });
});

describe("importedAgo", () => {
  const now = Date.parse("2026-12-15T11:00:00Z");

  it("liczy dni kalendarzowe w Warszawie", () => {
    expect(importedAgo("2026-12-15T07:00:00Z", now)).toBe("dzisiaj");
    expect(importedAgo("2026-12-14T22:59:00Z", now)).toBe("wczoraj");
    expect(importedAgo("2026-12-14T23:30:00Z", now)).toBe("dzisiaj");
    expect(importedAgo("2026-12-13T12:00:00Z", now)).toBe("przedwczoraj");
    expect(importedAgo("2026-12-12T13:05:00Z", now)).toBe("3 dni temu");
  });
  it("starsze daty w tygodniach, miesiącach i latach", () => {
    expect(importedAgo("2026-12-08T12:00:00Z", now)).toBe("w zeszłym tygodniu");
    expect(importedAgo("2026-12-01T12:00:00Z", now)).toBe("2 tygodnie temu");
    expect(importedAgo("2026-09-01T12:00:00Z", now)).toBe("3 miesiące temu");
    expect(importedAgo("2024-12-01T12:00:00Z", now)).toBe("2 lata temu");
  });
  it("data z przyszłości liczy się jako dzisiaj", () => {
    expect(importedAgo("2026-12-16T09:00:00Z", now)).toBe("dzisiaj");
  });
  it("bez daty albo z niepoprawną datą nic nie zwraca", () => {
    expect(importedAgo(null, now)).toBeNull();
    expect(importedAgo(undefined, now)).toBeNull();
    expect(importedAgo("nie-data", now)).toBeNull();
  });
});
