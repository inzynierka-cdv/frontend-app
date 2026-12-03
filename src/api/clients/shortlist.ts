import type { ShortlistItem, ShortlistUpdate } from "@/lib/schemas/shortlist";
import { applyShortlistChange } from "@/lib/shortlist";

const STORAGE_KEY = "mock-shortlist";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function read(): ShortlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as ShortlistItem[];
  } catch {
    return [];
  }
}

function write(items: ShortlistItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    return;
  }
}

export const shortlistApi = {
  list: async (): Promise<ShortlistItem[]> => {
    await delay(200);
    return read();
  },
  upsert: async (callId: string, update: ShortlistUpdate): Promise<ShortlistItem> => {
    await delay(200);
    const items = applyShortlistChange(read(), callId, update);
    write(items);
    return items.find((item) => item.callId === callId)!;
  },
  remove: async (callId: string): Promise<void> => {
    await delay(200);
    write(applyShortlistChange(read(), callId, null));
  },
};