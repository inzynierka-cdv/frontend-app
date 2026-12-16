import { describe, expect, it } from "vitest";
import { applySuggestion } from "./applySuggestion";

const suggestion = {
  themes: ["INVESTMENT" as const],
  costTypes: ["EQUIPMENT" as const, "SOFTWARE" as const],
  specialisations: ["KIS11" as const],
  rdScope: "NONE" as const,
};

describe("applySuggestion", () => {
  it("dodaje podpowiedzi do odpowiedzi użytkownika, bez powtórzeń", () => {
    const next = applySuggestion(
      { themes: ["DIGITALISATION"], costTypes: ["SOFTWARE"], specialisations: [], rdScope: "" },
      suggestion,
    );
    expect(next).toEqual({
      themes: ["DIGITALISATION", "INVESTMENT"],
      costTypes: ["SOFTWARE", "EQUIPMENT"],
      specialisations: ["KIS11"],
      rdScope: "NONE",
    });
  });

  it("nie zmienia odpowiedzi o B+R, którą użytkownik już dał", () => {
    const next = applySuggestion({ themes: [], costTypes: [], specialisations: [], rdScope: "RD_WORKS" }, suggestion);
    expect(next.rdScope).toBe("RD_WORKS");
  });

  it("brak podpowiedzi B+R zostawia pole puste", () => {
    const next = applySuggestion(
      { themes: [], costTypes: [], specialisations: [], rdScope: "" },
      { ...suggestion, rdScope: null },
    );
    expect(next.rdScope).toBe("");
  });
});
