"use client";

import { Suspense, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import EligibilityBadge from "@/components/calls/EligibilityBadge";
import MatchReasons, { MatchScore } from "@/components/calls/MatchReasons";
import PageText from "@/components/calls/PageText";
import PkdList from "@/components/calls/PkdList";
import { ShortlistStar } from "@/components/calls/ShortlistActions";
import AiMark, { aiKind } from "@/components/calls/AiMark";
import CommissionAttribution from "@/components/calls/CommissionAttribution";
import { needsCommissionAttribution } from "@/components/calls/attribution";
import { formatAmount, formatBudget, formatDeadline, formatImportedAt, regionLabel } from "@/components/calls/format";
import ImportedAt from "@/components/calls/ImportedAt";
import Alert from "@/components/ui/Alert";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Icon from "@/components/ui/Icon";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import {
  activityProfileLabels,
  areaKindLabels,
  beneficiaryLabels,
  costTypeLabels,
  documentRoleLabels,
  selectionModeLabels,
  supportFormLabels,
  themeLabels,
} from "@/lib/labels";
import type { AiKind, CallDetail, CallStatus, SelectionMode } from "@/lib/schemas/call";
import type { CostType } from "@/lib/schemas/preferences";
import type { ActivityProfile } from "@/lib/schemas/company";
import type { Theme } from "@/lib/schemas/preferences";

const statusLabels: Record<CallStatus, { label: string; tone: BadgeTone }> = {
  announced: { label: "Planowany", tone: "accent" },
  open: { label: "Trwa", tone: "success" },
  closed: { label: "Zakończony", tone: "neutral" },
  unknown: { label: "Termin nieznany", tone: "neutral" },
};

const groupLabels: Record<string, string> = {
  sme: "MŚP",
  micro: "mikroprzedsiębiorstwa",
  small: "małe przedsiębiorstwa",
  medium: "średnie przedsiębiorstwa",
  large: "duże przedsiębiorstwa",
  consortium: "konsorcja",
  startup: "startupy",
  research_body: "jednostki naukowe",
  local_authority: "samorządy",
  other: "inne",
};

const sourceLabels: Record<string, string> = {
  xlsx: "MFiPR – tabele naborów",
  portal: "Portal Funduszy Europejskich",
  feng: "Harmonogram FENG",
  govpl: "gov.pl",
  sedia: "API Komisji Europejskiej (Funding & Tenders)",
  parp_calls: "PARP",
};

function dateLabel(iso: string | null, approximate: boolean): string {
  if (!iso) return "nie podano";
  return `${approximate ? "około " : ""}${formatDeadline(iso)}`;
}

function smeLabel(value: boolean | null): string {
  if (value === true) return "tak";
  if (value === false) return "nie";
  return "nie podano";
}

type Fact = { term: string; value: ReactNode; ai?: AiKind };

// Facts the pipeline reads from the call's page and its regulamin; shown only when it found them
function regulaminFacts(call: CallDetail): Fact[] {
  const facts: Fact[] = [];
  if (call.callCode) facts.push({ term: "Numer naboru", value: call.callCode });
  if (call.selectionMode) {
    facts.push({
      term: "Tryb naboru",
      value: selectionModeLabels[call.selectionMode as SelectionMode] ?? call.selectionMode,
    });
  }
  const beneficiaries = call.beneficiaries ?? [];
  if (beneficiaries.length > 0) {
    facts.push({
      term: "Kto może złożyć wniosek",
      value: beneficiaries.map((b) => beneficiaryLabels[b] ?? b).join(", "),
      ai: aiKind(call, "beneficiaries"),
    });
  }
  const costTypes = call.costTypes ?? [];
  if (costTypes.length > 0) {
    facts.push({
      term: "Na co można wydać",
      value: costTypes.map((c) => costTypeLabels[c as CostType] ?? c).join(", "),
      ai: aiKind(call, "costTypes"),
    });
  }
  const areas = call.areas ?? [];
  if (areas.length > 0) {
    facts.push({
      term: "Obszar",
      value: areas.map((a) => `${a.name} (${areaKindLabels[a.kind] ?? a.kind})`).join(", "),
      ai: aiKind(call, "areas"),
    });
  }
  return facts;
}

function Facts({ items }: { items: Fact[] }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 px-4 pt-4 pb-6 sm:grid-cols-2 sm:px-6">
      {items.map((item) => (
        <div key={item.term} className="min-w-0">
          <dt className="text-[13px] text-ink-subtle">{item.term}</dt>
          <dd className="mt-0.5 text-sm font-medium break-words text-ink tabular-nums">
            {item.value}
            <AiMark kind={item.ai} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CallFacts({ call }: { call: CallDetail }) {
  const programme = [call.program, call.measure].filter(Boolean).join(", ");
  const profiles = (call.activityProfiles ?? []).map((p) => activityProfileLabels[p as ActivityProfile] ?? p);
  return (
    <Card>
      <CardHeader title="Najważniejsze informacje" />
      <Facts
        items={[
          { term: "Kwota na firmę", value: formatAmount(call), ai: aiKind(call, "amount") },
          {
            term: "Budżet naboru (wszystkie projekty)",
            value: formatBudget(call.budgetPln),
            ai: aiKind(call, "budgetPln"),
          },
          { term: "Forma wsparcia", value: supportFormLabels[call.supportForm], ai: aiKind(call, "supportForm") },
          { term: "Instytucja", value: call.institution || "nie podano", ai: aiKind(call, "institution") },
          { term: "Nabór od", value: dateLabel(call.opensAt, call.approximateDeadline) },
          { term: "Nabór do", value: dateLabel(call.closesAt, call.approximateDeadline) },
          { term: "Region", value: regionLabel(call.regions), ai: aiKind(call, "regions") },
          { term: "Program / działanie", value: programme || "nie podano" },
          ...regulaminFacts(call),
          { term: "Dla MŚP", value: smeLabel(call.forSme) },
          {
            term: "Dla kogo",
            value: call.groups.length ? call.groups.map((g) => groupLabels[g] ?? g).join(", ") : "nie podano",
            ai: aiKind(call, "groups"),
          },
          {
            term: "Profil działalności",
            value: profiles.length ? profiles.join(", ") : "dowolny",
            ai: profiles.length ? aiKind(call, "activityProfiles") : undefined,
          },
          { term: "Branże (PKD)", value: <PkdList codes={call.pkd} />, ai: aiKind(call, "pkd") },
          {
            term: "Źródła danych",
            value: call.sources.length ? call.sources.map((s) => sourceLabels[s] ?? s).join(", ") : "nie podano",
          },
          ...(call.importedAt && formatImportedAt(call.importedAt)
            ? [{ term: "W Grantoo od", value: <ImportedAt importedAt={call.importedAt} /> }]
            : []),
        ]}
      />
    </Card>
  );
}

function Documents({ call }: { call: CallDetail }) {
  const documents = call.documents ?? [];
  if (documents.length === 0) return null;
  return (
    <Card>
      <CardHeader
        title="Dokumenty naboru"
        description="Z tych dokumentów odczytaliśmy warunki naboru. Przed złożeniem wniosku przeczytaj aktualną wersję."
      />
      <ul data-testid="call-documents" className="flex flex-col gap-3 px-4 pt-4 pb-6 sm:px-6">
        {documents.map((document) => (
          <li key={document.url} className="min-w-0 text-sm">
            <a
              href={document.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-start gap-1.5 rounded-[4px] font-medium text-accent underline-offset-4 hover:text-accent-hover hover:underline"
            >
              <span className="min-w-0 break-words">
                {documentRoleLabels[document.role] ?? document.role}
                {document.title ? `: ${document.title}` : ""}
              </span>
              <Icon name="external" className="mt-0.5 size-3.5 flex-none" />
              <span className="sr-only">(otwiera się w nowej karcie)</span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function MatchPanel({ call }: { call: CallDetail }) {
  if (call.rules.length === 0) {
    return (
      <Card>
        <CardHeader
          title="Dopasowanie do firmy"
          description="Uzupełnij profil firmy, a sprawdzimy, czy możesz złożyć wniosek w tym naborze."
        />
        <div className="px-4 pt-4 pb-6 sm:px-6">
          <ButtonLink href="/onboarding/company" variant="secondary">
            Uzupełnij profil firmy
          </ButtonLink>
        </div>
      </Card>
    );
  }
  return (
    <Card>
      <CardHeader
        title="Dopasowanie do firmy"
        description="Każdy warunek, który sprawdziliśmy: najpierw to, co wyklucza albo wymaga uwagi."
        action={
          <div className="flex flex-wrap gap-2">
            <EligibilityBadge value={call.eligibility} />
            <MatchScore score={call.score} />
          </div>
        }
      />
      <div className="px-4 pt-4 pb-6 sm:px-6">
        <MatchReasons reasons={call.rules} limit={call.rules.length} className="gap-2.5" withEvidence />
      </div>
    </Card>
  );
}

function Description({ call }: { call: CallDetail }) {
  const themes = call.themes.map((t) => themeLabels[t as Theme] ?? t);
  if (!call.description && themes.length === 0) return null;
  return (
    <Card>
      <CardHeader title="O naborze" />
      <div className="flex flex-col gap-4 px-4 pt-4 pb-6 sm:px-6">
        {themes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {themes.map((theme) => (
              <Badge key={theme}>{theme}</Badge>
            ))}
            <AiMark kind={aiKind(call, "themes")} />
          </div>
        )}
        {call.description && (
          <p className="max-w-[75ch] text-[15px] leading-relaxed whitespace-pre-line text-ink-muted">
            {call.description}
          </p>
        )}
        {call.description && needsCommissionAttribution(call.sources) && <CommissionAttribution />}
      </div>
    </Card>
  );
}

export default function CallDetailPage() {
  return (
    <Suspense fallback={null}>
      <CallDetailContent />
    </Suspense>
  );
}

function CallDetailContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const detail = useQuery({
    queryKey: queryKeys.calls.detail(id),
    queryFn: () => api.calls.get(id),
  });
  const call = detail.data;

  return (
    <>
      <PageHeader
        title={call?.title ?? "Nabór"}
        description={call?.institution || undefined}
        actions={
          <>
            <ButtonLink href="/calls" variant="secondary">
              Wróć do naborów
            </ButtonLink>
            {call && call.status !== "closed" && (
              <ButtonLink href={`/calls/${encodeURIComponent(call.id)}/apply`}>Złóż wniosek</ButtonLink>
            )}
          </>
        }
      />

      {detail.isPending && (
        <div aria-busy="true" className="grid gap-4">
          <Skeleton className="h-48 rounded-card" />
          <Skeleton className="h-64 rounded-card" />
        </div>
      )}

      {detail.isError && (
        <Alert tone="danger" title="Nie udało się wczytać naboru.">
          {detail.error.message}
        </Alert>
      )}

      {detail.isSuccess && call === null && (
        <EmptyState
          icon="search"
          title="Nie ma takiego naboru"
          description="Mógł zostać usunięty ze źródła. Wróć do listy i wybierz konkurs jeszcze raz."
          action={
            <ButtonLink href="/calls" variant="secondary">
              Lista naborów
            </ButtonLink>
          }
        />
      )}

      {call && (
        <div data-testid="call-detail" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={statusLabels[call.status].tone} dot>
              {statusLabels[call.status].label}
            </Badge>
            <span className="inline-flex items-center">
              <Badge>{supportFormLabels[call.supportForm]}</Badge>
              <AiMark kind={aiKind(call, "supportForm")} />
            </span>
            <ShortlistStar callId={call.id} />
            {call.url && (
              <a
                href={call.url}
                target="_blank"
                rel="noreferrer"
                className="ml-auto inline-flex items-center gap-1.5 rounded-control px-1 py-1 text-sm font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline"
              >
                Strona naboru w źródle
                <Icon name="external" className="size-3.5" />
                <span className="sr-only">(otwiera się w nowej karcie)</span>
              </a>
            )}
          </div>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="flex min-w-0 flex-col gap-4">
              <CallFacts call={call} />
              <Documents call={call} />
              <Description call={call} />
              <PageText text={call.pageText} url={call.pageUrl ?? call.url} />
            </div>
            <MatchPanel call={call} />
          </div>
        </div>
      )}
    </>
  );
}
