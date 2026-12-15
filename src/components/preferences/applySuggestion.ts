import type { ProjectSuggestion } from "@/api/clients/preferences";
import type { Preferences } from "@/lib/schemas/preferences";

type Suggested = Pick<Preferences, "themes" | "costTypes" | "specialisations" | "rdScope">;

function union<T>(current: T[], added: T[]): T[] {
  return [...new Set([...current, ...added])];
}

/**
 * The form's answers after the user accepts an AI suggestion: what they chose stays, the suggestion only adds.
 * The R&D answer is filled in only when the user has not given one.
 */
export function applySuggestion(current: Suggested, suggestion: ProjectSuggestion): Suggested {
  return {
    themes: union(current.themes, suggestion.themes),
    costTypes: union(current.costTypes, suggestion.costTypes),
    specialisations: union(current.specialisations, suggestion.specialisations),
    rdScope: current.rdScope || suggestion.rdScope || "",
  };
}
