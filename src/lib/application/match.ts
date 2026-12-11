import type { CallDetail } from "@/lib/schemas/call";
import type { ApplicationDefinition } from "@/lib/schemas/application";
import { applicationDefinitions, genericDefinition } from "@/lib/mocks/applications";

type CallForMatch = Pick<CallDetail, "title" | "institution" | "measure" | "description">;

const callNumberPattern = /[A-Z]{2,6}\.\d{2}\.\d{2}-I[PZ]\.\d{2}-\d{3}\/\d{2}/gi;

export function extractCallNumbers(text: string): string[] {
  return (text.match(callNumberPattern) ?? []).map((n) => n.toUpperCase());
}

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

function callNumbers(call: CallForMatch): string[] {
  return extractCallNumbers([call.title, call.measure, call.description].filter(Boolean).join(" "));
}

export function callNumberFor(call: CallForMatch, def: ApplicationDefinition): string | null {
  return callNumbers(call)[0] ?? def.callNumber ?? null;
}

export function definitionFor(
  call: CallForMatch,
  defs: ApplicationDefinition[] = applicationDefinitions,
): ApplicationDefinition {
  const numbers = new Set(callNumbers(call));
  const byNumber = defs.find((d) => d.match.callNumbers.some((n) => numbers.has(n.toUpperCase())));
  if (byNumber) return byNumber;
  if (numbers.size > 0) return genericDefinition;

  const title = normalize(call.title);
  return defs.find((d) => d.match.titleIncludes.some((t) => title.includes(normalize(t)))) ?? genericDefinition;
}

export function isGeneric(def: ApplicationDefinition): boolean {
  return def.id === genericDefinition.id;
}

export function submissionFor(def: ApplicationDefinition, call: { url: string }) {
  return { system: def.submission.system, url: def.submission.url ?? call.url };
}
