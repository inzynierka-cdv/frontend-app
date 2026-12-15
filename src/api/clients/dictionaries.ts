import type { components } from "../generated/schema";
import { ApiError, http } from "../http";

export type TerytUnit = components["schemas"]["TerytUnitOut"];

export const dictionariesApi = {
  // Municipalities (and their parts) whose name starts with q; the backend wants at least 2 letters
  teryt: (q: string, signal?: AbortSignal): Promise<TerytUnit[]> =>
    http.get<TerytUnit[]>("/dictionaries/teryt", { q: q.trim(), limit: 10 }, signal),
  // The unit a saved code stands for; null when the register no longer has it
  terytUnit: async (code: string): Promise<TerytUnit | null> => {
    try {
      return await http.get<TerytUnit>(`/dictionaries/teryt/${encodeURIComponent(code)}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
};
