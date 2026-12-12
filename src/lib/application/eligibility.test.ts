import { describe, expect, it } from "vitest";
import { company, definition, preferences } from "./fixtures/context";
import { eligibilityWarnings } from "./eligibility";
import type { PrefillContext } from "./prefill";

const ctx: PrefillContext = { company, preferences, email: null };
const ids = (d = definition, c: PrefillContext = ctx) => eligibilityWarnings(d, c).map((w) => w.id);
const withEligibility = (e: Partial<typeof definition.eligibility>) => ({
  ...definition,
  eligibility: { ...definition.eligibility, ...e },
});

describe("eligibilityWarnings", () => {
  it("brak ostrzeżeń dla małej firmy bez problemów", () => {
    expect(ids()).toEqual([]);
  });

  it("duża firma przy naborze dla MŚP", () => {
    const large = { ...company, employees: 400, turnoverEur: 90_000_000, balanceSheetEur: 80_000_000, sizeCategory: "" };
    const warnings = eligibilityWarnings(definition, { ...ctx, company: large });
    expect(warnings).toEqual([expect.objectContaining({ id: "size", tone: "danger", title: "Nabór jest tylko dla MŚP" })]);
    expect(ids(withEligibility({ smeOnly: false }), { ...ctx, company: large })).toEqual([]);
  });

  it("wielkość firmy z kategorii profilu ma pierwszeństwo przed liczbami", () => {
    const linked = { ...company, sizeCategory: "LARGE" };
    expect(ids(definition, { ...ctx, company: linked })).toEqual(["size"]);
    const bigNumbersButSme = { ...company, employees: 400, turnoverEur: 90_000_000, balanceSheetEur: 80_000_000, sizeCategory: "MEDIUM" };
    expect(ids(definition, { ...ctx, company: bigNumbersButSme })).toEqual([]);
  });

  it("projekt poza województwami naboru", () => {
    expect(ids(withEligibility({ voivodeships: ["zachodniopomorskie"] }))).toEqual(["region"]);
    expect(ids(withEligibility({ voivodeships: ["mazowieckie"] }))).toEqual([]);
  });

  it("bez preferencji ocenia województwo firmy", () => {
    expect(ids(withEligibility({ voivodeships: ["lubelskie"] }), { ...ctx, preferences: null })).toEqual(["region"]);
  });

  it("projekt już rozpoczęty narusza efekt zachęty", () => {
    const started = { ...ctx, preferences: { ...preferences, alreadyStarted: "YES" as const } };
    const [warning] = eligibilityWarnings(definition, started);
    expect(warning).toMatchObject({ id: "incentive", tone: "warning", title: "W preferencjach zaznaczono, że projekt już się zaczął." });
    expect(ids(withEligibility({ incentiveEffect: false }), started)).toEqual([]);
  });

  it("odpowiedź TAK w oświadczeniach wykluczających", () => {
    const arrears = { ...ctx, preferences: { ...preferences, taxOrZusArrears: "YES" as const } };
    const [warning] = eligibilityWarnings(definition, arrears);
    expect(warning).toMatchObject({ id: "exclusion", tone: "danger" });
    expect(warning.body).toContain("zaległości w podatkach lub ZUS");
  });

  it("pomoc de minimis przy naborze de minimis", () => {
    const aid = { ...ctx, preferences: { ...preferences, deMinimisLast3YearsEur: 120_000 } };
    expect(ids(withEligibility({ deMinimis: true }), aid)).toEqual(["deMinimis"]);
    expect(ids(definition, aid)).toEqual([]);
  });

  it("firma założona po dacie granicznej", () => {
    const def = withEligibility({ foundedNotAfter: "2018-12-31" });
    expect(ids(def)).toEqual(["founded"]);
    expect(eligibilityWarnings(def, ctx)[0].body).toContain("31.12.2018");
    expect(ids(withEligibility({ foundedNotAfter: "2019-03-01" }))).toEqual([]);
  });

  it("bez danych reguły milczą", () => {
    const def = withEligibility({ voivodeships: ["lubelskie"], deMinimis: true, foundedNotAfter: "2000-01-01" });
    expect(ids(def, { company: null, preferences: null, email: null })).toEqual([]);
  });
});
