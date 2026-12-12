import Badge from "@/components/ui/Badge";
import Icon from "@/components/ui/Icon";
import type { PrefillSource } from "@/lib/schemas/application";
import { restoreLabel, sourceLabel } from "@/lib/application/prefill";

export default function PrefillBadge({
  source,
  state,
  onRestore,
}: {
  source: PrefillSource;
  state: "source" | "changed";
  onRestore: () => void;
}) {
  if (state === "source") {
    const icon = source.startsWith("company.") ? "building" : source.startsWith("preferences.") ? "sliders" : null;
    return (
      <span className="shrink-0">
        <Badge tone="accent">
          <span className="inline-flex items-center gap-1.5">
            {icon && <Icon name={icon} className="size-3.5" />}
            {sourceLabel(source)}
          </span>
        </Badge>
      </span>
    );
  }

  return (
    <span className="flex shrink-0 flex-wrap items-center gap-x-2 sm:justify-end gap-y-1">
      <Badge>Zmienione</Badge>
      <button
        type="button"
        onClick={onRestore}
        className="rounded-control text-[13px] font-medium text-ink-muted underline underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {restoreLabel(source)}
      </button>
    </span>
  );
}
