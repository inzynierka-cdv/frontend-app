import type { Preferences } from "@/lib/schemas/preferences";

const STORAGE_KEY = "mock-preferences";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const preferencesApi = {
  get: async (): Promise<Preferences | null> => {
    await delay(200);
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Preferences) : null;
    } catch {
      return null;
    }
  },
  save: async (body: Preferences): Promise<Preferences> => {
    await delay(400);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(body));
    } catch {
      return body;
    }
    return body;
  },
};