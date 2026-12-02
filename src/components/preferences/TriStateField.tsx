import { useId } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { triStateLabels } from "@/lib/labels";
import type { TriState } from "@/lib/schemas/preferences";
import { FieldError } from "@/components/form/Field";
import { SegmentedRadio } from "@/components/ui/choice";

type Props = {
  label: string;
  hint?: string;
  registration: UseFormRegisterReturn;
  error?: string;
};

const options = (Object.keys(triStateLabels) as TriState[]).map((value) => ({
  value,
  label: triStateLabels[value],
}));

export default function TriStateField({ label, hint, registration, error }: Props) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

  return (
    <div
      role="radiogroup"
      aria-labelledby={`${id}-label`}
      className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-8"
    >
      <div className="min-w-0">
        <p id={`${id}-label`} className="text-[15px] leading-snug font-medium text-ink">
          {label}
        </p>
        {hint && (
          <p id={`${id}-hint`} className="mt-1 text-[13px] leading-snug text-ink-muted">
            {hint}
          </p>
        )}
      </div>
      <SegmentedRadio options={options} inputProps={registration} describedBy={describedBy} />
      {error && (
        <div className="sm:col-span-2">
          <FieldError id={`${id}-error`}>{error}</FieldError>
        </div>
      )}
    </div>
  );
}
