import { describe, expect, it } from "vitest";
import { applicationDefinitions } from "@/lib/mocks/applications";
import { criterionSource } from "./criteria";

const criterion = { id: "c", name: "Innowacyjność", scoring: "0–5 pkt", description: "Opis" };
const sources = [
  { label: "Regulamin wyboru projektów", url: "https://example.com/rwp.pdf" },
  { label: "FAQ", url: "https://example.com/faq.pdf" },
];

describe("criterionSource", () => {
  it("bierze zastrzeżenie kryterium, gdy je ma", () => {
    expect(criterionSource({ ...criterion, caveat: "Na podstawie FAQ z 14.08.2025." }, { sources })).toBe(
      "Na podstawie FAQ z 14.08.2025.",
    );
  });

  it("bez zastrzeżenia podaje pierwszy dokument źródłowy naboru", () => {
    expect(criterionSource(criterion, { sources })).toBe("Źródło: Regulamin wyboru projektów");
  });

  it("bez zastrzeżenia i źródeł nie zwraca nic", () => {
    expect(criterionSource(criterion, { sources: [] })).toBeNull();
  });

  it("każde kryterium podpięte pod pole w makietach ma źródło", () => {
    for (const definition of applicationDefinitions) {
      const used = new Set(definition.sections.flatMap((s) => s.fields.map((f) => f.criterion)).filter(Boolean));
      for (const c of definition.criteria.filter((c) => used.has(c.id))) {
        expect(criterionSource(c, definition), `${definition.id}/${c.id}`).toBeTruthy();
      }
    }
  });
});
