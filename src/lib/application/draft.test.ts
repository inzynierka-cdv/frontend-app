import { describe, expect, it } from "vitest";
import { applicationDraftSchema } from "@/lib/schemas/application";
import { definition, emptyDraft } from "./fixtures/context";
import { markReady, newDraft, reconcileDraft, setAnswer, toggleAttachment } from "./draft";

const now = new Date("2026-12-11T12:00:00.000Z");
const later = new Date("2026-12-11T12:05:00.000Z");

describe("newDraft", () => {
  it("tworzy poprawny, pusty szkic", () => {
    const draft = newDraft("c1", definition, { title: "Nabór", institution: "PARP", deadline: null, url: "https://example.com" }, now);
    expect(applicationDraftSchema.safeParse(draft).success).toBe(true);
    expect(draft).toMatchObject({ callId: "c1", definitionId: "t", status: "in_progress", answers: {}, createdAt: now.toISOString() });
  });
});

describe("zmiany szkicu", () => {
  it("setAnswer zapisuje odpowiedź i czas", () => {
    const draft = setAnswer(emptyDraft(), "title", "Projekt", later);
    expect(draft.answers.title).toBe("Projekt");
    expect(draft.savedAt).toBe(later.toISOString());
  });

  it("zmiana po oznaczeniu gotowości wraca do edycji", () => {
    const ready = markReady(emptyDraft(), now);
    expect(ready.status).toBe("ready");
    expect(setAnswer(ready, "title", "x", later).status).toBe("in_progress");
    expect(toggleAttachment(ready, "plan", true, later).status).toBe("in_progress");
  });

  it("toggleAttachment zaznacza i odznacza", () => {
    const on = toggleAttachment(emptyDraft(), "plan", true, now);
    expect(on.attachments.plan).toBe(true);
    expect(toggleAttachment(on, "plan", false, now).attachments.plan).toBe(false);
  });
});

describe("reconcileDraft", () => {
  it("bez zmiany definicji zwraca ten sam szkic", () => {
    const draft = emptyDraft();
    expect(reconcileDraft(draft, definition)).toBe(draft);
  });

  it("po zmianie definicji zostawia odpowiedzi do istniejących pól", () => {
    const draft = emptyDraft({
      definitionId: "stara",
      answers: { title: "Projekt", removed: "x" },
      prefilled: { removed: { source: "company.name", value: "x" }, companyName: { source: "company.name", value: "Firma" } },
      attachments: { gone: true },
    });
    const next = reconcileDraft(draft, definition);
    expect(next.definitionId).toBe("t");
    expect(next.answers).toEqual({ title: "Projekt" });
    expect(Object.keys(next.prefilled)).toEqual(["companyName"]);
    expect(next.attachments).toEqual({});
  });
});
