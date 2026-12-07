import type { Preferences } from "@/lib/schemas/preferences";
import { ApiError, http } from "../http";

const optionalAmounts = [
  "amountMinPln",
  "amountMaxPln",
  "ownContributionPercent",
  "deMinimisLast3YearsEur",
] as const;

function normalize(body: Preferences): Preferences {
  const next = { ...body };
  for (const key of optionalAmounts) {
    if (next[key] === null) delete next[key];
  }
  return next;
}

export const preferencesApi = {
  get: async (): Promise<Preferences | null> => {
    try {
      return normalize(await http.get<Preferences>("/preferences/me"));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
  save: async (body: Preferences): Promise<Preferences> => {
    return normalize(await http.put<Preferences>("/preferences/me", body));
  },
};
