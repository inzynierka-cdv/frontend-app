import type { Limit } from "@/lib/schemas/application";
import { plural } from "./plural";

export type Measure = {
  used: number;
  max: number;
  min?: number;
  unit: Limit["unit"];
  over: boolean;
  under: boolean;
};

export function countChars(text: string): number {
  return Array.from(text.replace(/\r\n/g, "\n")).length;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function measure(text: string, limit: Limit): Measure {
  const used = limit.unit === "chars" ? countChars(text) : countWords(text);
  const min = limit.unit === "words" ? limit.min : undefined;
  return {
    used,
    max: limit.max,
    ...(min ? { min } : {}),
    unit: limit.unit,
    over: used > limit.max,
    under: min !== undefined && used > 0 && used < min,
  };
}

export const groupDigits = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export const unitForms: Record<Limit["unit"], [string, string, string]> = {
  chars: ["znak", "znaki", "znaków"],
  words: ["słowo", "słowa", "słów"],
};

export function limitLabel(m: Measure): string {
  const range = m.min ? `${groupDigits(m.min)}–${groupDigits(m.max)}` : groupDigits(m.max);
  return `${groupDigits(m.used)} / ${range} ${plural(m.max, unitForms[m.unit])}`;
}
