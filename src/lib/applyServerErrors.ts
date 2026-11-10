import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "@/api/http";

type FastApiValidationItem = { loc: (string | number)[]; msg: string };

export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): boolean {
  if (!(error instanceof ApiError) || error.status !== 422) return false;
  const detail = (error.body as { detail?: unknown } | null)?.detail;
  if (!Array.isArray(detail)) return false;

  for (const item of detail as FastApiValidationItem[]) {
    const field = item.loc.at(-1);
    if (typeof field === "string") {
      setError(field as Path<T>, { type: "server", message: item.msg });
    }
  }
  return true;
}