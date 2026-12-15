import { describe, expect, it } from "vitest";
import { toCompanyPrefill } from "./companies";
import type { components } from "../generated/schema";

type Response = components["schemas"]["CompanyLookupResponse"];

const base: Response = {
  name: "PRZYKŁADOWA SPÓŁKA AKCYJNA",
  nip: "1111111111",
  regon: "123456785",
  krs: "0000123456",
  legal_form: "SPÓŁKA AKCYJNA",
  address: {
    street: "TESTOWA",
    house_number: "5",
    apartment_number: "2",
    postal_code: "00-001",
    city: "WARSZAWA",
    voivodeship: "MAZOWIECKIE",
  },
  pkd: [
    { code: "47.11.Z", primary: false },
    { code: "47.19.Z", primary: true },
  ],
  sources: ["KRS"],
  fetched_at: "2026-12-02T10:00:00Z",
  activity_profiles: ["TRADE"],
};

describe("toCompanyPrefill", () => {
  it("rozpoznaje formę prawną", () => {
    expect(toCompanyPrefill(base).legalForm).toBe("SA");
    expect(toCompanyPrefill({ ...base, legal_form: "OSOBA FIZYCZNA" }).legalForm).toBe("JDG");
  });

  it("skleja ulicę z numerem domu i mieszkania", () => {
    expect(toCompanyPrefill(base).street).toBe("TESTOWA 5/2");
  });

  it("zamienia województwo na nazwę z listy", () => {
    expect(toCompanyPrefill(base).voivodeship).toBe("mazowieckie");
    const prefixed = { ...base, address: { ...base.address, voivodeship: "województwo mazowieckie" } };
    expect(toCompanyPrefill(prefixed).voivodeship).toBe("mazowieckie");
  });

  it("pomija województwo, którego nie ma na liście", () => {
    const unknown = { ...base, address: { ...base.address, voivodeship: "BAWARIA" } };
    expect(toCompanyPrefill(unknown)).not.toHaveProperty("voivodeship");
  });

  it("zaznacza profile działalności podpowiedziane z PKD", () => {
    expect(toCompanyPrefill(base).activityProfiles).toEqual(["TRADE"]);
    expect(toCompanyPrefill({ ...base, activity_profiles: ["FISHING", "NOWY_PROFIL"] }).activityProfiles).toEqual([
      "FISHING",
    ]);
    expect(toCompanyPrefill({ ...base, activity_profiles: [] })).not.toHaveProperty("activityProfiles");
  });

  it("bierze kod TERYT gminy siedziby, gdy rejestr go podaje", () => {
    expect(toCompanyPrefill(base)).not.toHaveProperty("seatTeryt");
    const ceidg = { ...base, address: { ...base.address, municipality: "Kraków", teryt: "1261011" } };
    expect(toCompanyPrefill(ceidg).seatTeryt).toBe("1261011");
    const partial = { ...base, address: { ...base.address, teryt: "12610" } };
    expect(toCompanyPrefill(partial)).not.toHaveProperty("seatTeryt");
  });

  it("wybiera główne PKD", () => {
    expect(toCompanyPrefill(base).pkdMain).toBe("47.19.Z");
  });

  it("zachowuje wszystkie kody PKD dla dopasowania naborów", () => {
    expect(toCompanyPrefill(base).pkd).toEqual(["47.11.Z", "47.19.Z"]);
    expect(toCompanyPrefill({ ...base, pkd: [] })).not.toHaveProperty("pkd");
  });

  it("przepisuje datę rozpoczęcia z CEIDG", () => {
    expect(toCompanyPrefill({ ...base, started_on: "2014-07-29" }).startedOn).toBe("2014-07-29");
  });

  it("pomija puste pola, żeby nie nadpisać formularza", () => {
    const result = toCompanyPrefill({ ...base, name: null, krs: null });
    expect(result).not.toHaveProperty("name");
    expect(result).not.toHaveProperty("krs");
  });
});