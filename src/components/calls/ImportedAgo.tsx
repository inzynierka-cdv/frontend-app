"use client";

import Tooltip from "@/components/ui/Tooltip";
import { formatImportedAt, importedAgo, importedAtHint } from "@/components/calls/format";
import { useNow } from "@/hooks/useNow";

export default function ImportedAgo({
  importedAt,
  separated = false,
}: {
  importedAt: string | null | undefined;
  separated?: boolean;
}) {
  const now = useNow();
  const full = formatImportedAt(importedAt);
  const ago = now === null ? null : importedAgo(importedAt, now);
  if (!importedAt || !full || !ago) return null;
  return (
    <span className="inline-flex items-center gap-2 text-[13px] text-ink-subtle">
      {separated && <span aria-hidden="true">·</span>}
      <Tooltip
        content={
          <>
            <span className="block font-semibold">W Grantoo od {full}</span>
            <span className="mt-1 block text-white/75">{importedAtHint}</span>
          </>
        }
      >
        <button
          type="button"
          data-testid="call-imported-ago"
          className="cursor-help rounded-control py-1 underline-offset-4 transition-colors duration-150 ease-out hover:text-ink-muted hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <time dateTime={importedAt}>Dodano {ago}</time>
        </button>
      </Tooltip>
    </span>
  );
}
