import { describe, expect, it } from "vitest";
import type { ProjectSuggestion } from "@/api/clients/preferences";
import { costTypeLabels, specialisationLabels } from "./labels";
import { costTypeSchema, specialisationSchema, themeSchema, type CostType, type Specialisation } from "./schemas/preferences";

// The codes the backend's suggestion may return (generated from its OpenAPI) must be the form's codes: tsc fails here
// when one side gains or loses a code
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
const costTypesAgree: Same<ProjectSuggestion["costTypes"][number], CostType> = true;
const specialisationsAgree: Same<ProjectSuggestion["specialisations"][number], Specialisation> = true;
const themesInForm: Same<Extract<ProjectSuggestion["themes"][number], string>, Exclude<(typeof themeSchema.options)[number], "OTHER">> = true;

describe("słowniki wspólne z loaderem i backendem", () => {
  it("kody typów wydatków są w tej samej kolejności co silver.cost_type", () => {
    // A copy of loader-api migration 021 (silver.cost_type) and the backend's COST_TYPES
    expect(Object.entries(costTypeLabels)).toEqual([
      ["EQUIPMENT", "Maszyny, urządzenia i sprzęt"],
      ["CONSTRUCTION", "Roboty budowlane: budowa, przebudowa, modernizacja"],
      ["REAL_ESTATE", "Zakup nieruchomości i gruntów"],
      ["INTANGIBLE", "Wartości niematerialne i prawne: licencje, patenty, know-how"],
      ["SOFTWARE", "Oprogramowanie i usługi IT"],
      ["STAFF", "Wynagrodzenia personelu projektu"],
      ["RD_SERVICES", "Usługi badawcze i podwykonawstwo prac B+R"],
      ["ADVISORY", "Usługi doradcze i eksperckie"],
      ["TRAINING", "Szkolenia"],
      ["PROMOTION", "Promocja, targi i działania na rynkach zagranicznych"],
      ["ENERGY_INSTALLATIONS", "Instalacje OZE i poprawa efektywności energetycznej"],
      ["WORKING_CAPITAL", "Kapitał obrotowy i koszty bieżące"],
    ]);
    expect(Object.keys(costTypeLabels)).toEqual(costTypeSchema.options);
  });

  it("każda specjalizacja KIS ma nazwę", () => {
    expect(Object.keys(specialisationLabels)).toEqual(specialisationSchema.options);
    expect(specialisationSchema.options).toHaveLength(13);
  });

  it("typy z backendu zgadzają się z formularzem", () => {
    expect([costTypesAgree, specialisationsAgree, themesInForm]).toEqual([true, true, true]);
  });
});
