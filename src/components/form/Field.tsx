import type { ReactNode } from "react";

type Props = { label: string; hint?: string; error?: string; children: ReactNode };

export default function Field({ label, hint, error, children }: Props) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{label}</span>
      {hint && <span className="text-xs text-gray-500">{hint}</span>}
      {children}
      {error && <span className="text-sm text-red-600">{error}</span>}
    </label>
  );
}