"use client";

import { useCallback, useEffect } from "react";
import { create } from "zustand";
import type { ApplicationDefinition, ApplicationDraft } from "@/lib/schemas/application";
import {
  markReady as markDraftReady,
  newDraft,
  reconcileDraft,
  setAnswer as setDraftAnswer,
  toggleAttachment as toggleDraftAttachment,
} from "@/lib/application/draft";
import { applyPrefill, restorePrefill, type PrefillContext } from "@/lib/application/prefill";
import { loadDraft, saveDraft } from "@/lib/application/storage";

export type SaveState = "idle" | "saved" | "error";

type Entry = { draft: ApplicationDraft | null; corrupt: boolean; saveState: SaveState };

type DraftStore = {
  entries: Record<string, Entry>;
  put: (key: string, entry: Partial<Entry>) => void;
};

const emptyEntry: Entry = { draft: null, corrupt: false, saveState: "idle" };

const useDraftStore = create<DraftStore>()((set) => ({
  entries: {},
  put: (key, entry) =>
    set((state) => ({ entries: { ...state.entries, [key]: { ...(state.entries[key] ?? emptyEntry), ...entry } } })),
}));

const SAVE_DELAY = 500;

export function readStoredDraft(userId: string, callId: string) {
  return typeof window === "undefined" ? { draft: null, corrupt: false } : loadDraft(window.localStorage, userId, callId);
}

export function useApplicationDraft({
  userId,
  callId,
  definition,
  call,
  prefill,
}: {
  userId: string;
  callId: string;
  definition: ApplicationDefinition;
  call: ApplicationDraft["call"];
  prefill: PrefillContext | null;
}) {
  const key = `${userId}:${callId}`;
  const entry = useDraftStore((state) => state.entries[key]) ?? emptyEntry;
  const put = useDraftStore((state) => state.put);
  const draft = entry.draft;

  const ready = prefill !== null;

  useEffect(() => {
    if (!ready) return;
    const current = useDraftStore.getState().entries[key]?.draft;
    if (current && current.definitionId === definition.id) return;
    const stored = current ? { draft: current, corrupt: false } : readStoredDraft(userId, callId);
    const base = stored.draft ? reconcileDraft(stored.draft, definition) : newDraft(callId, definition, call, new Date());
    const initial = prefill ? applyPrefill(definition, base, prefill) : base;
    put(key, { draft: initial, corrupt: stored.corrupt });
  }, [ready, key, userId, callId, definition, call, prefill, put]);

  useEffect(() => {
    if (!draft || !prefill) return;
    const next = applyPrefill(definition, draft, prefill);
    if (next !== draft) put(key, { draft: next });
  }, [draft, prefill, definition, key, put]);

  useEffect(() => {
    if (!draft) return;
    const save = () => put(key, { saveState: saveDraft(window.localStorage, userId, draft) ? "saved" : "error" });
    const timer = window.setTimeout(save, SAVE_DELAY);
    const onHide = () => {
      if (document.visibilityState === "hidden") save();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [draft, key, userId, put]);

  const update = useCallback(
    (change: (current: ApplicationDraft) => ApplicationDraft) => {
      const current = useDraftStore.getState().entries[key]?.draft;
      if (current) put(key, { draft: change(current) });
    },
    [key, put],
  );

  return {
    draft,
    corrupt: entry.corrupt,
    saveState: entry.saveState,
    setAnswer: useCallback(
      (fieldId: string, value: string) => update((d) => setDraftAnswer(d, fieldId, value, new Date())),
      [update],
    ),
    restore: useCallback(
      (fieldId: string) =>
        update((d) => {
          const restored = restorePrefill(d, fieldId);
          return setDraftAnswer(restored, fieldId, restored.answers[fieldId] ?? "", new Date());
        }),
      [update],
    ),
    toggleAttachment: useCallback(
      (id: string, checked: boolean) => update((d) => toggleDraftAttachment(d, id, checked, new Date())),
      [update],
    ),
    markReady: useCallback(() => update((d) => markDraftReady(d, new Date())), [update]),
  };
}
