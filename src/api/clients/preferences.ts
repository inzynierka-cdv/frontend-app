import { projectDetailDefaults, type Preferences } from "@/lib/schemas/preferences";
import type { components } from "../generated/schema";
import { ApiError, http } from "../http";

// What the model read from the project's description; nothing is saved until the user accepts it
export type ProjectSuggestion = components["schemas"]["ProjectSuggestion"];

const optionalAmounts = [
  "amountMinPln",
  "amountMaxPln",
  "ownContributionPercent",
  "deMinimisLast3YearsEur",
  "projectTotalCostPln",
  "trl",
] as const;

function normalize(body: Preferences): Preferences {
  // A backend from before the regulamin facts does not return the project details
  const next: Preferences = { ...projectDetailDefaults, ...body };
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
  // 503 with code "suggest_unavailable" when the backend has the model turned off or it failed
  suggest: (description: string): Promise<ProjectSuggestion> =>
    http.post<ProjectSuggestion>("/preferences/suggest", { description: description.trim() }),
};
