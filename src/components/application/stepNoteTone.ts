import type { StepNote } from "@/lib/application/progress";

export const stepNoteTone: Record<StepNote["tone"], string> = {
  done: "text-ink-subtle",
  todo: "text-ink-subtle",
  missing: "text-warning",
  danger: "text-danger",
};
