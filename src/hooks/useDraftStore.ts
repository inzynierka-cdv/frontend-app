"use client";

import { create } from "zustand";
import type { ApplicationDraft } from "@/lib/schemas/application";

export type SaveState = "idle" | "saved" | "error";

export type DraftEntry = { draft: ApplicationDraft | null; corrupt: boolean; saveState: SaveState };

type DraftStore = {
  entries: Record<string, DraftEntry>;
  put: (key: string, entry: Partial<DraftEntry>) => void;
};

export const emptyDraftEntry: DraftEntry = { draft: null, corrupt: false, saveState: "idle" };

export const useDraftStore = create<DraftStore>()((set) => ({
  entries: {},
  put: (key, entry) =>
    set((state) => ({ entries: { ...state.entries, [key]: { ...(state.entries[key] ?? emptyDraftEntry), ...entry } } })),
}));
