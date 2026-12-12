import { describe, expect, it } from "vitest";
import { company, definition, emptyDraft, preferences } from "./fixtures/context";
import { applyPrefill, prefillState, prefillValue, restoreLabel, restorePrefill, sourceLabel } from "./prefill";

const ctx = { company, preferences, email: "anna@example.com" };

describe("prefillValue", () => {
  it("składa adres i używa etykiet", () => {
    expect(prefillValue("company.address", ctx)).toBe("Prosta 1, 00-001 Warszawa");
    expect(prefillValue("company.legalForm", ctx)).toBe("Sp. z o.o.");
    expect(prefillValue("company.size", ctx)).toBe("Małe przedsiębiorstwo");
    expect(prefillValue("preferences.amountMaxPln", ctx)).toBe("2000000");
    expect(prefillValue("account.email", ctx)).toBe("anna@example.com");
  });

  it("pomija puste wartości i niewiadome", () => {
    expect(prefillValue("company.regon", ctx)).toBeNull();
    expect(prefillValue("preferences.vatRecoverable", { ...ctx, preferences: { ...preferences, vatRecoverable: "UNKNOWN" } })).toBeNull();
    expect(prefillValue("company.name", { ...ctx, company: null })).toBeNull();
  });
});

describe("wielkość firmy", () => {
  it("bierze kategorię z profilu, gdy jest", () => {
    const medium = { ...company, sizeCategory: "MEDIUM" };
    expect(prefillValue("company.size", { ...ctx, company: medium })).toBe("Średnie przedsiębiorstwo");
  });

  it("liczy z danych, gdy profil nie ma znanej kategorii", () => {
    const unknown = { ...company, sizeCategory: "" };
    expect(prefillValue("company.size", { ...ctx, company: unknown })).toBe("Małe przedsiębiorstwo");
  });
});

describe("applyPrefill", () => {
  it("wypełnia puste pola i zapamiętuje wstawioną wartość", () => {
    const draft = applyPrefill(definition, emptyDraft(), ctx);
    expect(draft.answers.companyName).toBe("Przykładowa Sp. z o.o.");
    expect(draft.answers.vat).toBe("YES");
    expect(draft.prefilled.shortDescription).toEqual({ source: "preferences.projectDescription", value: preferences.projectDescription });
    expect(prefillState(draft, "companyName")).toBe("source");
    expect(draft.answers.title).toBeUndefined();
    expect(draft.answers.regon).toBeUndefined();
  });

  it("nie nadpisuje tekstu użytkownika", () => {
    const draft = applyPrefill(definition, emptyDraft({ answers: { shortDescription: "Mój opis" } }), ctx);
    expect(draft.answers.shortDescription).toBe("Mój opis");
    expect(draft.prefilled.shortDescription).toBeUndefined();
    expect(prefillState(draft, "shortDescription")).toBeNull();
  });

  it("nie wypełnia ponownie pola wyczyszczonego ręcznie", () => {
    const first = applyPrefill(definition, emptyDraft(), ctx);
    const cleared = { ...first, answers: { ...first.answers, shortDescription: "" } };
    expect(applyPrefill(definition, cleared, ctx).answers.shortDescription).toBe("");
  });

  it("dopełnia pola firmy, gdy profil pojawi się później", () => {
    const withoutCompany = applyPrefill(definition, emptyDraft(), { ...ctx, company: null });
    expect(withoutCompany.answers.companyName).toBeUndefined();
    expect(withoutCompany.answers.shortDescription).toBe(preferences.projectDescription);
    const later = applyPrefill(definition, { ...withoutCompany, answers: { ...withoutCompany.answers, shortDescription: "Zmieniony" } }, ctx);
    expect(later.answers.companyName).toBe("Przykładowa Sp. z o.o.");
    expect(later.answers.shortDescription).toBe("Zmieniony");
  });

  it("zwraca ten sam obiekt, gdy nie ma nic do wypełnienia", () => {
    const draft = applyPrefill(definition, emptyDraft(), ctx);
    expect(applyPrefill(definition, draft, ctx)).toBe(draft);
  });
});

describe("zmienione i przywrócone", () => {
  it("przechodzi źródło → zmienione → źródło → zmienione", () => {
    const draft = applyPrefill(definition, emptyDraft(), ctx);
    const edited = { ...draft, answers: { ...draft.answers, shortDescription: "Inaczej" } };
    expect(prefillState(edited, "shortDescription")).toBe("changed");
    const restored = restorePrefill(edited, "shortDescription");
    expect(restored.answers.shortDescription).toBe(preferences.projectDescription);
    expect(prefillState(restored, "shortDescription")).toBe("source");
    const again = { ...restored, answers: { ...restored.answers, shortDescription: "Znowu" } };
    expect(prefillState(again, "shortDescription")).toBe("changed");
  });

  it("restorePrefill bez zapisanej wartości nic nie zmienia", () => {
    const draft = emptyDraft();
    expect(restorePrefill(draft, "title")).toBe(draft);
  });
});

describe("etykiety", () => {
  it("nazywa źródła", () => {
    expect(sourceLabel("company.nip")).toBe("Z profilu firmy");
    expect(sourceLabel("preferences.projectDescription")).toBe("Z preferencji");
    expect(sourceLabel("account.email")).toBe("Z konta");
    expect(restoreLabel("preferences.amountMaxPln")).toBe("Przywróć z preferencji");
    expect(restoreLabel("company.name")).toBe("Przywróć z profilu firmy");
  });
});
