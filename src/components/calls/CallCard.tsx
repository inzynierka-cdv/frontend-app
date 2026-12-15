import Link from "next/link";
import type { Call } from "@/lib/schemas/call";
import { supportFormLabels } from "@/lib/labels";
import Badge from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import EligibilityBadge from "@/components/calls/EligibilityBadge";
import ShortlistActions, { ShortlistStar } from "@/components/calls/ShortlistActions";
import { formatAmount, formatBudget, formatDeadline, regionLabel } from "@/components/calls/format";
import PkdList from "@/components/calls/PkdList";
import MatchReasons, { MatchScore } from "@/components/calls/MatchReasons";
import AiMark, { aiKind } from "@/components/calls/AiMark";
import ImportedAgo from "@/components/calls/ImportedAgo";

export function callHref(id: string): string {
  return `/calls/${encodeURIComponent(id)}`;
}

export default function CallCard({ call }: { call: Call }) {
  const details = [
    { term: "Kwota na firmę", value: formatAmount(call), ai: aiKind(call, "amount") },
    { term: "Budżet naboru", value: formatBudget(call.budgetPln), ai: aiKind(call, "budgetPln") },
    { term: "Termin", value: call.deadline ? formatDeadline(call.deadline) : "termin nieokreślony" },
    { term: "Region", value: regionLabel(call.regions), ai: aiKind(call, "regions") },
    { term: "Branże (PKD)", value: <PkdList codes={call.pkd} />, ai: aiKind(call, "pkd") },
  ];

  return (
    <Card as="article" data-testid="call-card" className="flex flex-col">
      <div className="flex flex-1 flex-col px-4 pt-3 pb-5 sm:px-5 sm:pt-4">
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 pt-1">
            <EligibilityBadge value={call.eligibility} />
            <MatchScore score={call.score} />
            <span className="inline-flex items-center">
              <Badge>{supportFormLabels[call.supportForm]}</Badge>
              <AiMark kind={aiKind(call, "supportForm")} />
            </span>
          </div>
          <div className="-mr-1.5">
            <ShortlistStar callId={call.id} />
          </div>
        </div>
        <h2 className="mt-3.5 text-[17px] leading-snug font-semibold tracking-tight text-pretty break-words text-ink">
          <Link href={callHref(call.id)} className="underline-offset-4 hover:underline focus-visible:underline">
            {call.title}
          </Link>
        </h2>
        <p className="mt-1 pb-5 text-sm break-words text-ink-muted">
          {call.institution}
          {call.institution && <AiMark kind={aiKind(call, "institution")} />}
        </p>
        <MatchReasons reasons={call.reasons} />
        <dl className="mt-auto grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line-soft pt-4">
          {details.map((d) => (
            <div key={d.term} className="min-w-0">
              <dt className="text-[13px] text-ink-subtle">{d.term}</dt>
              <dd className="mt-0.5 text-sm font-medium break-words text-ink tabular-nums">
                {d.value}
                <AiMark kind={d.ai} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-col gap-3 border-t border-line-soft px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {call.url && (
            <a
              href={call.url}
              target="_blank"
              rel="noreferrer"
              className="-ml-1 inline-flex items-center gap-1.5 rounded-control px-1 py-1 text-sm font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              Źródło
              <Icon name="external" className="size-3.5" />
              <span className="sr-only">(otwiera się w nowej karcie)</span>
            </a>
          )}
          <ImportedAgo importedAt={call.importedAt} separated={Boolean(call.url)} />
        </div>
        <ShortlistActions callId={call.id} />
      </div>
    </Card>
  );
}
