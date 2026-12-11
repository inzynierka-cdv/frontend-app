import Badge from "@/components/ui/Badge";
import Icon from "@/components/ui/Icon";
import type { SaveState } from "@/hooks/useApplicationDraft";
import { deadlineInfo, formatDeadlineDate } from "@/lib/application/deadline";
import { plural } from "@/lib/application/plural";

const pad = (n: number) => String(n).padStart(2, "0");

export default function StatusStrip({
  deadline,
  progress,
  saveState,
  savedAt,
  now,
}: {
  deadline: string | null;
  progress: { filled: number; total: number };
  saveState: SaveState;
  savedAt: string;
  now: Date;
}) {
  const info = deadlineInfo(deadline, now);
  const percent = progress.total ? Math.round((progress.filled / progress.total) * 100) : 100;
  const saved = new Date(savedAt);

  return (
    <div className="mb-8 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-3">
      <div className="bg-surface px-4 py-3">
        <p className="text-[13px] text-ink-subtle">Termin naboru</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-ink tabular-nums">
          {deadline && <span>{formatDeadlineDate(deadline)}</span>}
          <Badge tone={info.tone}>{info.label}</Badge>
        </p>
      </div>
      <div className="bg-surface px-4 py-3">
        <p id="application-progress-label" className="text-[13px] text-ink-subtle">
          Postęp
        </p>
        <div className="mt-1.5 flex items-center gap-3">
          <div
            role="progressbar"
            aria-labelledby="application-progress-label"
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.filled}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted"
          >
            <div className="h-full rounded-full bg-accent transition-[width] duration-200 ease-out" style={{ width: `${percent}%` }} />
          </div>
          <span data-testid="application-progress" className="text-sm font-medium text-ink tabular-nums">
            {progress.filled} z {progress.total} {plural(progress.total, ["pola", "pól", "pól"])}
          </span>
        </div>
      </div>
      <div className="bg-surface px-4 py-3" aria-live="polite">
        <p className="text-[13px] text-ink-subtle">Szkic</p>
        {saveState === "error" ? (
          <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-danger">
            <Icon name="alert" className="size-4" />
            Nie udało się zapisać w przeglądarce
          </p>
        ) : saveState === "saved" ? (
          <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-ink">
            <Icon name="check" className="size-4 text-success" />
            Zapisano w przeglądarce · {pad(saved.getHours())}:{pad(saved.getMinutes())}
          </p>
        ) : (
          <p className="mt-0.5 text-sm text-ink-muted">Zapisuje się w tej przeglądarce</p>
        )}
      </div>
    </div>
  );
}
