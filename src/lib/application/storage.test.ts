import { describe, expect, it } from "vitest";
import { emptyDraft } from "./fixtures/context";
import { draftKey, loadDraft, readStoredDraft, saveDraft } from "./storage";

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (key: string) => data[key] ?? null,
    setItem: (key: string, value: string) => {
      data[key] = value;
    },
  };
}

describe("draftKey", () => {
  it("rozdziela użytkowników i nabory", () => {
    expect(draftKey("u1", "c1")).toBe("grantoo:application:u1:c1");
    expect(draftKey("u1", "c1")).not.toBe(draftKey("u2", "c1"));
  });
});

describe("loadDraft", () => {
  it("brak zapisu", () => {
    expect(loadDraft(memory(), "u1", "c1")).toEqual({ draft: null, corrupt: false });
  });

  it("uszkodzony JSON", () => {
    expect(loadDraft(memory({ [draftKey("u1", "c1")]: "{nie json" }), "u1", "c1")).toEqual({ draft: null, corrupt: true });
  });

  it("inna wersja", () => {
    const stored = JSON.stringify({ ...emptyDraft(), version: 2 });
    expect(loadDraft(memory({ [draftKey("u1", "c1")]: stored }), "u1", "c1")).toEqual({ draft: null, corrupt: true });
  });

  it("zapis i odczyt", () => {
    const storage = memory();
    const draft = emptyDraft({ answers: { title: "Projekt" } });
    expect(saveDraft(storage, "u1", draft)).toBe(true);
    expect(loadDraft(storage, "u1", "c1")).toEqual({ draft, corrupt: false });
    expect(loadDraft(storage, "u2", "c1").draft).toBeNull();
  });

  it("odczyt z wyjątkiem storage jak brak zapisu", () => {
    const broken = { getItem: () => { throw new Error("SecurityError"); } };
    expect(loadDraft(broken, "u1", "c1")).toEqual({ draft: null, corrupt: false });
  });
});

describe("saveDraft", () => {
  it("zwraca false przy przepełnieniu", () => {
    const full = { setItem: () => { throw new DOMException("full", "QuotaExceededError"); } };
    expect(saveDraft(full, "u1", emptyDraft())).toBe(false);
  });
});

describe("readStoredDraft", () => {
  it("bez przeglądarki nie ma szkicu ani błędu", () => {
    expect(readStoredDraft("u1", "c1")).toEqual({ draft: null, corrupt: false });
  });
});
