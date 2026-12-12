import { describe, expect, it } from "vitest";
import { applicationDefinitionSchema, applicationDraftSchema } from "./application";

function definition(fields: unknown[], extra: Record<string, unknown> = {}) {
  return {
    id: "test",
    callNumber: null,
    title: "Nabór testowy",
    institution: "Instytucja",
    match: { callNumbers: [], titleIncludes: [] },
    submission: { system: "LSI", url: "https://example.com" },
    eligibility: { smeOnly: true, voivodeships: null, incentiveEffect: true, deMinimis: false },
    sources: [{ label: "Regulamin", url: "https://example.com/regulamin.pdf" }],
    sections: [{ id: "projekt", title: "Projekt", fields }],
    criteria: [],
    attachments: [],
    ...extra,
  };
}

const title = { id: "title", type: "text", label: "Tytuł", required: true };

function firstIssuePath(input: unknown) {
  const result = applicationDefinitionSchema.safeParse(input);
  expect(result.success).toBe(false);
  return result.error?.issues[0].path;
}

describe("applicationDefinitionSchema", () => {
  it("przyjmuje minimalną definicję", () => {
    expect(applicationDefinitionSchema.safeParse(definition([title])).success).toBe(true);
  });

  it("przyjmuje submission bez adresu", () => {
    const input = definition([title], { submission: { system: "system instytucji", url: null } });
    expect(applicationDefinitionSchema.safeParse(input).success).toBe(true);
  });

  it("odrzuca to samo id pola w dwóch sekcjach", () => {
    const input = definition([title], {
      sections: [
        { id: "a", title: "A", fields: [title] },
        { id: "b", title: "B", fields: [title] },
      ],
    });
    expect(firstIssuePath(input)).toEqual(["sections", 1, "fields", 0, "id"]);
  });

  it("odrzuca odwołanie do nieistniejącego kryterium", () => {
    expect(firstIssuePath(definition([{ ...title, criterion: "x" }]))).toEqual([
      "sections", 0, "fields", 0, "criterion",
    ]);
  });

  it("odrzuca select bez opcji", () => {
    expect(firstIssuePath(definition([{ ...title, type: "select" }]))).toEqual([
      "sections", 0, "fields", 0, "options",
    ]);
  });

  it("odrzuca dokument bez załącznika", () => {
    expect(firstIssuePath(definition([{ ...title, type: "document", required: false }]))).toEqual([
      "sections", 0, "fields", 0, "attachment",
    ]);
  });

  it("odrzuca limit na polu liczbowym", () => {
    const field = { ...title, type: "number", limit: { unit: "chars", max: 10 } };
    expect(firstIssuePath(definition([field]))).toEqual(["sections", 0, "fields", 0, "limit"]);
  });

  it("odrzuca jednostkę na polu tekstowym", () => {
    expect(firstIssuePath(definition([{ ...title, unit: "zł" }]))).toEqual([
      "sections", 0, "fields", 0, "unit",
    ]);
  });

  it("przyjmuje typy i maksymalny rozmiar załącznika", () => {
    const input = definition([title], { attachments: [{ id: "model", name: "Model", required: true, accept: [".xlsx"], maxSizeMb: 5 }] });
    expect(applicationDefinitionSchema.safeParse(input).success).toBe(true);
  });

  it("odrzuca typ załącznika bez kropki i rozmiar 0", () => {
    const badType = definition([title], { attachments: [{ id: "m", name: "M", required: true, accept: ["xlsx"] }] });
    const badSize = definition([title], { attachments: [{ id: "m", name: "M", required: true, maxSizeMb: 0 }] });
    expect(applicationDefinitionSchema.safeParse(badType).success).toBe(false);
    expect(applicationDefinitionSchema.safeParse(badSize).success).toBe(false);
  });

  it("przyjmuje dokument powiązany z istniejącym załącznikiem", () => {
    const input = definition(
      [{ id: "plan", type: "document", label: "Biznesplan", required: false, attachment: "plan", pages: 10 }],
      { attachments: [{ id: "plan", name: "Biznesplan", required: true }] },
    );
    expect(applicationDefinitionSchema.safeParse(input).success).toBe(true);
  });
});

describe("applicationDraftSchema", () => {
  const draft = {
    version: 1,
    callId: "c1",
    definitionId: "test",
    call: { title: "Nabór", institution: "PARP", deadline: null, url: "https://example.com" },
    answers: { title: "Projekt" },
    prefilled: {},
    status: "in_progress",
    createdAt: "2026-12-11T10:00:00.000Z",
    savedAt: "2026-12-11T10:00:00.000Z",
  };

  it("przyjmuje poprawny szkic", () => {
    expect(applicationDraftSchema.safeParse(draft).success).toBe(true);
  });

  it("stary szkic ze stanem załączników wczytuje się, a pole jest pomijane", () => {
    const file = { name: "plan.pdf", size: 1000, type: "application/pdf", addedAt: "2026-12-11T10:00:00.000Z" };
    for (const attachments of [{ plan: true, extra: false }, { plan: file }]) {
      const parsed = applicationDraftSchema.safeParse({ ...draft, attachments });
      expect(parsed.success).toBe(true);
      expect(parsed.data).not.toHaveProperty("attachments");
    }
  });

  it("odrzuca inną wersję", () => {
    expect(applicationDraftSchema.safeParse({ ...draft, version: 2 }).success).toBe(false);
  });

  it("odrzuca nieznany status", () => {
    expect(applicationDraftSchema.safeParse({ ...draft, status: "sent" }).success).toBe(false);
  });
});
