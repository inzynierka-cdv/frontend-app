import Alert from "@/components/ui/Alert";
import type { EligibilityWarning } from "@/lib/application/eligibility";

export default function EligibilityAlerts({ warnings }: { warnings: EligibilityWarning[] }) {
  if (warnings.length === 0) return null;
  return (
    <div className="flex flex-col gap-3">
      {warnings.map((warning) => (
        <Alert key={warning.id} tone={warning.tone} title={warning.title}>
          {warning.body}
        </Alert>
      ))}
    </div>
  );
}
