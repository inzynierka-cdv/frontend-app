import { describe, expect, it } from "vitest";
import { companySchema, identifierSchema } from "./company";
import { registerSchema } from "./auth";

describe("identifierSchema", () => {
  it.each(["1111111111", "123456785", "12345678901235"])("przyjmuje %s", (value) => {
    expect(identifierSchema.safeParse(value).success).toBe(true);
  });

  it.each(["123", "11111111111", "abcdefghij"])("odrzuca %s", (value) => {
    expect(identifierSchema.safeParse(value).success).toBe(false);
  });

  it.each(["1234567890", "123456789", "12345678901234"])("odrzuca numer z błędną sumą kontrolną: %s", (value) => {
    const result = identifierSchema.safeParse(value);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Ten numer nie jest poprawnym NIP ani REGON. Sprawdź cyfry.");
  });
});

describe("companySchema – NIP i REGON", () => {
  const company = {
    nip: "1234563218",
    name: "Przykładowa Firma Testowa",
    regon: "123456785",
    krs: "",
    legalForm: "SP_ZOO",
    street: "ul. Testowa 12",
    postalCode: "00-950",
    city: "Warszawa",
    voivodeship: "mazowieckie",
    pkdMain: "62.01.Z",
    startedOn: "",
    employees: 12,
    turnoverEur: 1,
    balanceSheetEur: 1,
    turnoverPrevEur: 1,
    balancePrevEur: 1,
    hasLinkedEnterprises: false,
    linkedEnterprisesNote: "",
  };
  const issues = (values: Partial<typeof company>) =>
    companySchema.safeParse({ ...company, ...values }).error?.issues.map((i) => [i.path.join("."), i.message]) ?? [];

  it("przyjmuje poprawne numery i pusty REGON", () => {
    expect(issues({})).toEqual([]);
    expect(issues({ regon: "" })).toEqual([]);
    expect(issues({ regon: "12345678901235" })).toEqual([]);
  });
  it("odrzuca NIP z błędną sumą kontrolną", () => {
    expect(issues({ nip: "1234567890" })).toEqual([["nip", "Niepoprawny NIP – sprawdź cyfry"]]);
  });
  it("przy złym formacie NIP pokazuje tylko błąd formatu", () => {
    expect(issues({ nip: "123" })).toEqual([["nip", "NIP to 10 cyfr, bez kresek"]]);
  });
  it("odrzuca REGON z błędną sumą albo złą długością", () => {
    expect(issues({ regon: "123456789" })).toEqual([["regon", "Niepoprawny REGON – sprawdź cyfry"]]);
    expect(issues({ regon: "1234" })).toEqual([["regon", "REGON to 9 albo 14 cyfr"]]);
  });
});

describe("registerSchema", () => {
  it("odrzuca różne hasła i pokazuje błąd pod powtórzeniem", () => {
    const result = registerSchema.safeParse({
      email: "jan@firma.pl",
      password: "haslo1234",
      confirmPassword: "inne12345",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["confirmPassword"]);
  });

  it("przyjmuje poprawne dane", () => {
    const result = registerSchema.safeParse({
      email: "jan@firma.pl",
      password: "haslo1234",
      confirmPassword: "haslo1234",
    });
    expect(result.success).toBe(true);
  });
});