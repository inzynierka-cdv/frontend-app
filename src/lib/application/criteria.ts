import type { ApplicationDefinition, Criterion } from "@/lib/schemas/application";

export function criterionSource(criterion: Criterion, definition: Pick<ApplicationDefinition, "sources">): string | null {
  if (criterion.caveat) return criterion.caveat;
  const source = definition.sources[0];
  return source ? `Źródło: ${source.label}` : null;
}
