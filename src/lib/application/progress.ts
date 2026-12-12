import type { ApplicationDefinition, ApplicationDraft, ApplicationField, Section } from "@/lib/schemas/application";
import { measure } from "./count";
import { plural } from "./plural";
import { fieldError } from "./validate";

export type StepNote = { tone: "done" | "todo" | "missing" | "danger"; text: string };

export type StepItem = { id: string; title: string; note: StepNote };

export const ATTACHMENTS_STEP = "zalaczniki";
export const SUMMARY_STEP = "podsumowanie";
export const SUBMIT_STEP = "zlozenie";

const fieldForms: [string, string, string] = ["pole", "pola", "pól"];

const countable = (field: ApplicationField) => field.required && field.type !== "document";

function isOver(field: ApplicationField, answers: Record<string, string>) {
  return Boolean(field.limit && measure(answers[field.id] ?? "", field.limit).over);
}

export function overallProgress(def: ApplicationDefinition, answers: Record<string, string>) {
  const fields = def.sections.flatMap((s) => s.fields).filter(countable);
  return { filled: fields.filter((f) => !fieldError(f, answers)).length, total: fields.length };
}

export function sectionNote(section: Section, answers: Record<string, string>): StepNote {
  const over = section.fields.filter((f) => isOver(f, answers)).length;
  if (over > 0) return { tone: "danger", text: `przekroczony limit w ${over} ${over === 1 ? "polu" : "polach"}` };

  const required = section.fields.filter(countable);
  const missing = required.filter((f) => fieldError(f, answers));
  if (missing.length === 0) return { tone: "done", text: "gotowe" };
  if (missing.length === 1) {
    const label = missing[0].label;
    return { tone: "missing", text: `brak: ${label.charAt(0).toLowerCase()}${label.slice(1)}` };
  }
  if (missing.length === required.length) {
    return { tone: "todo", text: `${missing.length} ${plural(missing.length, fieldForms)} do wypełnienia` };
  }
  return { tone: "missing", text: `brak ${missing.length} ${plural(missing.length, ["pola", "pól", "pól"])}` };
}

export function missingFields(def: ApplicationDefinition, answers: Record<string, string>) {
  return def.sections.flatMap((section) =>
    section.fields.flatMap((field) => {
      const message = fieldError(field, answers);
      return message ? [{ sectionId: section.id, field, message }] : [];
    }),
  );
}

export function summaryNote(def: ApplicationDefinition, answers: Record<string, string>): StepNote {
  if (missingFields(def, answers).length === 0) return { tone: "done", text: "gotowe do przeniesienia" };
  return { tone: "todo", text: def.attachments.length ? "braki, załączniki, eksport" : "braki, eksport" };
}

export function canSubmit(def: ApplicationDefinition, draft: Pick<ApplicationDraft, "status" | "answers">): boolean {
  return draft.status === "ready" && missingFields(def, draft.answers).length === 0;
}

export function firstIncompleteStep(def: ApplicationDefinition, answers: Record<string, string>): string {
  return def.sections.find((s) => sectionNote(s, answers).tone !== "done")?.id ?? SUMMARY_STEP;
}
