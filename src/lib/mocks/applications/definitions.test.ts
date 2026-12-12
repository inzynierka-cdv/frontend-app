import { describe, expect, it } from "vitest";
import { applicationDefinitionSchema, type ApplicationDefinition } from "@/lib/schemas/application";
import { applicationDefinitions, genericDefinition } from "./index";

const all = [...applicationDefinitions, genericDefinition];
const byId = (id: string) => all.find((d) => d.id === id) as ApplicationDefinition;
const fields = (d: ApplicationDefinition) => d.sections.flatMap((s) => s.fields);

describe("definicje wniosków", () => {
  it.each(all.map((d) => [d.id, d] as const))("%s przechodzi schemat", (_, definition) => {
    const result = applicationDefinitionSchema.safeParse(definition);
    expect(result.error?.issues ?? []).toEqual([]);
  });

  it("ma 6 dedykowanych definicji i szablon ogólny", () => {
    expect(applicationDefinitions).toHaveLength(6);
    expect(genericDefinition.id).toBe("generic");
  });

  it("id definicji są unikalne", () => {
    expect(new Set(all.map((d) => d.id)).size).toBe(all.length);
  });

  it.each(applicationDefinitions.map((d) => [d.id, d] as const))("%s ma źródło", (_, d) => {
    expect(d.sources.length).toBeGreaterThan(0);
  });

  it.each(applicationDefinitions.map((d) => [d.id, d] as const))("%s ma regułę dopasowania", (_, d) => {
    expect(d.match.callNumbers.length + d.match.titleIncludes.length).toBeGreaterThan(0);
  });

  it("szablon ogólny nie ma reguły dopasowania ani kryteriów", () => {
    expect(genericDefinition.match).toEqual({ callNumbers: [], titleIncludes: [] });
    expect(genericDefinition.criteria).toEqual([]);
    expect(genericDefinition.submission.url).toBeNull();
  });

  it("SMART ma krótki opis z limitem 4000 znaków", () => {
    expect(fields(byId("smart")).some((f) => f.limit?.unit === "chars" && f.limit.max === 4000)).toBe(true);
  });

  it("PhotonQBoost liczy słowa", () => {
    expect(fields(byId("photonqboost")).some((f) => f.limit?.unit === "words")).toBe(true);
    expect(byId("photonqboost").eligibility.foundedNotAfter).toBe("2026-07-19");
  });

  it("EIC ma short proposal jako dokument do 12 stron", () => {
    expect(fields(byId("eic-accelerator")).some((f) => f.type === "document" && f.pages === 12)).toBe(true);
  });

  it.each(all.map((d) => [d.id, d] as const))("%s zaczyna się sekcją wnioskodawcy z nazwą z profilu", (_, d) => {
    expect(d.sections[0].id).toBe("wnioskodawca");
    expect(d.sections[0].fields.some((f) => f.prefill === "company.name")).toBe(true);
  });
});
