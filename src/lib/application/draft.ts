import type { ApplicationDefinition, ApplicationDraft } from "@/lib/schemas/application";

export function newDraft(
  callId: string,
  def: ApplicationDefinition,
  call: ApplicationDraft["call"],
  now: Date,
): ApplicationDraft {
  const timestamp = now.toISOString();
  return {
    version: 1,
    callId,
    definitionId: def.id,
    call,
    answers: {},
    prefilled: {},
    status: "in_progress",
    createdAt: timestamp,
    savedAt: timestamp,
  };
}

function pick<T>(record: Record<string, T>, keep: Set<string>): Record<string, T> {
  return Object.fromEntries(Object.entries(record).filter(([key]) => keep.has(key)));
}

export function reconcileDraft(draft: ApplicationDraft, def: ApplicationDefinition): ApplicationDraft {
  if (draft.definitionId === def.id) return draft;
  const fields = new Set(def.sections.flatMap((s) => s.fields.map((f) => f.id)));
  return {
    ...draft,
    definitionId: def.id,
    answers: pick(draft.answers, fields),
    prefilled: pick(draft.prefilled, fields),
    status: "in_progress",
  };
}

export function refreshCall(draft: ApplicationDraft, call: ApplicationDraft["call"]): ApplicationDraft {
  const same = (Object.keys(call) as (keyof ApplicationDraft["call"])[]).every((key) => draft.call[key] === call[key]);
  return same ? draft : { ...draft, call };
}

export function setAnswer(draft: ApplicationDraft, fieldId: string, value: string, now: Date): ApplicationDraft {
  return {
    ...draft,
    answers: { ...draft.answers, [fieldId]: value },
    status: "in_progress",
    savedAt: now.toISOString(),
  };
}

export function markReady(draft: ApplicationDraft, now: Date): ApplicationDraft {
  return { ...draft, status: "ready", savedAt: now.toISOString() };
}
