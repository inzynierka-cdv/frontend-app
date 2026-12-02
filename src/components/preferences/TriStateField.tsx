import type { UseFormRegisterReturn } from "react-hook-form";
import { triStateLabels } from "@/lib/labels";
import type { TriState } from "@/lib/schemas/preferences";

type Props = {
  label: string;
  hint?: string;
  registration: UseFormRegisterReturn;
  error?: string;
};

const values = Object.keys(triStateLabels) as TriState[];

export default function TriStateField({ label, hint, registration, error }: Props) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="text-sm font-medium">{label}</legend>
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
      <div className="flex gap-4">
        {values.map((value) => (
          <label key={value} className="flex items-center gap-1">
            <input type="radio" value={value} {...registration} />
            {triStateLabels[value]}
          </label>
        ))}
      </div>
      {error && <span className="text-sm text-red-600">{error}</span>}
    </fieldset>
  );
}