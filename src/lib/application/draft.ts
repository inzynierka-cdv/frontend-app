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
    attachments: {},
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
  const attachments = new Set(def.attachments.map((a) => a.id));
  return {
    ...draft,
    definitionId: def.id,
    answers: pick(draft.answers, fields),
    prefilled: pick(draft.prefilled, fields),
    attachments: pick(draft.attachments, attachments),
  };
}

export function setAnswer(draft: ApplicationDraft, fieldId: string, value: string, now: Date): ApplicationDraft {
  return {
    ...draft,
    answers: { ...draft.answers, [fieldId]: value },
    status: "in_progress",
    savedAt: now.toISOString(),
  };
}

export function toggleAttachment(draft: ApplicationDraft, id: string, checked: boolean, now: Date): ApplicationDraft {
  return {
    ...draft,
    attachments: { ...draft.attachments, [id]: checked },
    status: "in_progress",
    savedAt: now.toISOString(),
  };
}

export function markReady(draft: ApplicationDraft, now: Date): ApplicationDraft {
  return { ...draft, status: "ready", savedAt: now.toISOString() };
}
