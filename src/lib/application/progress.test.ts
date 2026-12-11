import { describe, expect, it } from "vitest";
import type { ApplicationDefinition } from "@/lib/schemas/application";
import { plural } from "./plural";
import { attachmentsNote, firstIncompleteStep, missingFields, overallProgress, sectionNote } from "./progress";

const def: ApplicationDefinition = {
  id: "t",
  callNumber: null,
  title: "T",
  institution: "I",
  match: { callNumbers: [], titleIncludes: [] },
  submission: { system: "LSI", url: null },
  eligibility: { smeOnly: false, voivodeships: null, incentiveEffect: false, deMinimis: false },
  sources: [],
  sections: [
    {
      id: "projekt",
      title: "Projekt",
      fields: [
        { id: "title", type: "text", label: "Tytuł", required: true, limit: { unit: "chars", max: 10 } },
        { id: "startDate", type: "date", label: "Data rozpoczęcia", required: true },
        { id: "endDate", type: "date", label: "Data zakończenia", required: true },
        { id: "note", type: "text", label: "Uwagi", required: false, limit: { unit: "chars", max: 3 } },
        { id: "plan", type: "document", label: "Plan", required: true, attachment: "plan" },
      ],
    },
    {
      id: "rynek",
      title: "Rynek",
      fields: [
        { id: "a", type: "text", label: "A", required: true },
        { id: "b", type: "text", label: "B", required: true },
        { id: "c", type: "text", label: "C", required: true },
        { id: "d", type: "text", label: "D", required: true },
      ],
    },
  ],
  criteria: [],
  attachments: [
    { id: "plan", name: "Plan", required: true },
    { id: "extra", name: "Extra", required: false },
  ],
};

const [projekt, rynek] = def.sections;
const complete = { title: "Tytuł", startDate: "2026-09-01", endDate: "2026-12-01" };

describe("plural", () => {
  it("odmienia polskie liczebniki", () => {
    const forms: [string, string, string] = ["pole", "pola", "pól"];
    expect(plural(1, forms)).toBe("pole");
    expect(plural(3, forms)).toBe("pola");
    expect(plural(5, forms)).toBe("pól");
    expect(plural(12, forms)).toBe("pól");
    expect(plural(22, forms)).toBe("pola");
    expect(plural(0, forms)).toBe("pól");
  });
});

describe("overallProgress", () => {
  it("liczy wymagane pola bez dokumentów", () => {
    expect(overallProgress(def, {})).toEqual({ filled: 0, total: 7 });
    expect(overallProgress(def, complete)).toEqual({ filled: 3, total: 7 });
  });

  it("nie liczy pola z błędem", () => {
    expect(overallProgress(def, { ...complete, title: "x".repeat(11) }).filled).toBe(2);
  });
});

describe("sectionNote", () => {
  it("gotowe, gdy wszystkie wymagane są poprawne", () => {
    expect(sectionNote(projekt, complete)).toEqual({ tone: "done", text: "gotowe" });
  });

  it("nazywa jedyny brak", () => {
    expect(sectionNote(projekt, { title: "Tytuł", startDate: "2026-09-01" })).toEqual({
      tone: "missing",
      text: "brak: data zakończenia",
    });
  });

  it("liczy pola, gdy nic nie wypełniono", () => {
    expect(sectionNote(rynek, {})).toEqual({ tone: "todo", text: "4 pola do wypełnienia" });
  });

  it("liczy braki, gdy część wypełniono", () => {
    expect(sectionNote(rynek, { a: "x", b: "y" })).toEqual({ tone: "missing", text: "brak 2 pól" });
  });

  it("przekroczony limit ma pierwszeństwo, także w polu nieobowiązkowym", () => {
    expect(sectionNote(projekt, { ...complete, note: "abcd" })).toEqual({
      tone: "danger",
      text: "przekroczony limit w 1 polu",
    });
    expect(sectionNote(projekt, { ...complete, title: "x".repeat(11), note: "abcd" }).text).toBe(
      "przekroczony limit w 2 polach",
    );
  });
});

describe("attachmentsNote", () => {
  it("liczy przygotowane załączniki", () => {
    expect(attachmentsNote(def, {})).toEqual({ tone: "todo", text: "0 z 2 przygotowanych" });
    expect(attachmentsNote(def, { plan: true })).toEqual({ tone: "todo", text: "1 z 2 przygotowanych" });
  });

  it("jest gotowe dopiero, gdy wszystkie są przygotowane", () => {
    const ids = def.attachments.map((a) => a.id);
    expect(attachmentsNote(def, Object.fromEntries(ids.map((id) => [id, true]))).tone).toBe("done");
  });

  it("opisuje brak załączników", () => {
    expect(attachmentsNote({ ...def, attachments: [] }, {})).toEqual({ tone: "done", text: "brak na tym etapie" });
  });
});

describe("missingFields", () => {
  it("zwraca braki z komunikatami i sekcją", () => {
    const missing = missingFields(def, complete);
    expect(missing.map((m) => m.field.id)).toEqual(["a", "b", "c", "d"]);
    expect(missing[0]).toMatchObject({ sectionId: "rynek", message: "Uzupełnij to pole" });
  });
});

describe("firstIncompleteStep", () => {
  it("wskazuje pierwszą sekcję z brakami", () => {
    expect(firstIncompleteStep(def, {}, {})).toBe("projekt");
    expect(firstIncompleteStep(def, complete, {})).toBe("rynek");
  });

  it("potem załączniki, potem podsumowanie", () => {
    const all = { ...complete, a: "1", b: "1", c: "1", d: "1" };
    expect(firstIncompleteStep(def, all, {})).toBe("zalaczniki");
    expect(firstIncompleteStep(def, all, { plan: true })).toBe("podsumowanie");
  });
});
