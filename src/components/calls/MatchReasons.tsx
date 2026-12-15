import Badge, { type BadgeTone } from "@/components/ui/Badge";
import Icon, { type IconName } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import type { MatchReason } from "@/lib/schemas/call";

const MAX_REASONS = 3;

function mark(reason: MatchReason): { icon: IconName; color: string } {
  switch (reason.outcome) {
    case "FAIL":
      return reason.strictness === "hard"
        ? { icon: "x-circle", color: "text-danger" }
        : { icon: "alert", color: "text-warning" };
    case "UNKNOWN":
      return { icon: "info", color: "text-ink-subtle" };
    case "INFO":
      return { icon: "info", color: "text-accent" };
    default:
      return { icon: "check-circle", color: "text-success" };
  }
}

function scoreTone(score: number): BadgeTone {
  if (score >= 70) return "success";
  if (score >= 40) return "accent";
  return "neutral";
}

export function MatchScore({ score }: { score: number | null | undefined }) {
  if (score === null || score === undefined) return null;
  return (
    <Badge tone={scoreTone(score)}>
      <span className="tabular-nums">Dopasowanie {score}%</span>
    </Badge>
  );
}

// Where the call's fact behind a reason comes from: the sentence quoted from the regulamin and a link to it
function Evidence({ reason }: { reason: MatchReason }) {
  if (!reason.evidence && !reason.documentUrl) return null;
  return (
    <span data-testid="match-evidence" className="mt-1 flex flex-col gap-1">
      {reason.evidence && (
        <q className="border-l-2 border-line pl-2.5 text-[13px] leading-snug text-ink-subtle italic">
          {reason.evidence}
        </q>
      )}
      {reason.documentUrl && (
        <a
          href={reason.documentUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-fit items-center gap-1 rounded-[4px] text-[13px] font-medium text-accent underline-offset-4 hover:text-accent-hover hover:underline"
        >
          {reason.evidence ? "Zobacz w regulaminie" : "Regulamin naboru"}
          <Icon name="external" className="size-3" />
          <span className="sr-only">(otwiera się w nowej karcie)</span>
        </a>
      )}
    </span>
  );
}

// The backend already orders reasons: what excludes, what is uncertain, then what passed.
export default function MatchReasons({
  reasons,
  limit = MAX_REASONS,
  className = "mb-4",
  withEvidence = false,
}: {
  reasons: MatchReason[] | undefined;
  limit?: number;
  className?: string;
  // Show under each reason the regulamin's sentence it rests on (the call's page has room for it, a card does not)
  withEvidence?: boolean;
}) {
  if (!reasons || reasons.length === 0) return null;
  return (
    <ul data-testid="match-reasons" className={cx("flex flex-col gap-1.5", className)}>
      {reasons.slice(0, limit).map((reason) => {
        const { icon, color } = mark(reason);
        return (
          <li key={reason.code} className="flex items-start gap-2 text-sm text-ink-muted">
            <Icon name={icon} className={cx("mt-0.5 size-4 flex-none", color)} />
            <span className="flex min-w-0 flex-col break-words">
              <span>{reason.message}</span>
              {withEvidence && <Evidence reason={reason} />}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
