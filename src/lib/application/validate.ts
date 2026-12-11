import type { ApplicationField } from "@/lib/schemas/application";
import { measure, unitForms } from "./count";
import { plural } from "./plural";

export function parseNumber(value: string): number | null {
  const normalized = value.replace(/\s/g, "").replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  return Number(normalized);
}

export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function fieldError(field: ApplicationField, answers: Record<string, string>): string | null {
  if (field.type === "document") return null;
  const value = answers[field.id] ?? "";
  if (!value.trim()) return field.required ? "Uzupełnij to pole" : null;

  if (field.limit) {
    const m = measure(value, field.limit);
    const forms = unitForms[field.limit.unit];
    if (m.over) {
      const excess = m.used - m.max;
      return `Za długie o ${excess} ${plural(excess, forms)}`;
    }
    if (m.under && m.min) return `Za krótkie – minimum ${m.min} ${plural(m.min, forms)}`;
  }

  if (field.type === "number" && parseNumber(value) === null) return "Podaj liczbę";

  if (field.type === "date") {
    if (!isValidDate(value)) return "Podaj datę w formacie rrrr-mm-dd";
    const start = answers.startDate;
    if (field.id === "endDate" && start && isValidDate(start) && value < start) {
      return "Data zakończenia jest wcześniejsza niż data rozpoczęcia";
    }
  }

  return null;
}
