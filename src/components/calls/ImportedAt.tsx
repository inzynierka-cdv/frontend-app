import Icon from "@/components/ui/Icon";
import Tooltip from "@/components/ui/Tooltip";
import { formatImportedAt, importedAtHint } from "@/components/calls/format";

export default function ImportedAt({ importedAt }: { importedAt: string }) {
  const full = formatImportedAt(importedAt);
  if (!full) return null;
  return (
    <span data-testid="call-imported-at" className="inline-flex items-center gap-1.5">
      <time dateTime={importedAt}>{full}</time>
      <Tooltip content={importedAtHint}>
        <button
          type="button"
          aria-label="Co oznacza ta data"
          className="-my-1 inline-grid size-6 cursor-help place-items-center rounded-full text-ink-subtle transition-colors duration-150 ease-out hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
        >
          <Icon name="info" className="size-4" />
        </button>
      </Tooltip>
    </span>
  );
}
