import { applicationDraftSchema, type ApplicationDraft } from "@/lib/schemas/application";

export function draftKey(userId: string, callId: string): string {
  return `grantoo:application:${userId}:${callId}`;
}

export function loadDraft(
  storage: Pick<Storage, "getItem">,
  userId: string,
  callId: string,
): { draft: ApplicationDraft | null; corrupt: boolean } {
  let raw: string | null;
  try {
    raw = storage.getItem(draftKey(userId, callId));
  } catch {
    return { draft: null, corrupt: false };
  }
  if (raw === null) return { draft: null, corrupt: false };

  try {
    const parsed = applicationDraftSchema.safeParse(JSON.parse(raw));
    return parsed.success && parsed.data.callId === callId
      ? { draft: parsed.data, corrupt: false }
      : { draft: null, corrupt: true };
  } catch {
    return { draft: null, corrupt: true };
  }
}

export function saveDraft(storage: Pick<Storage, "setItem">, userId: string, draft: ApplicationDraft): boolean {
  try {
    storage.setItem(draftKey(userId, draft.callId), JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function readStoredDraft(userId: string, callId: string): { draft: ApplicationDraft | null; corrupt: boolean } {
  return typeof window === "undefined" ? { draft: null, corrupt: false } : loadDraft(window.localStorage, userId, callId);
}
