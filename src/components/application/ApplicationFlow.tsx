"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Alert from "@/components/ui/Alert";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { useApplicationDraft, type SaveState } from "@/hooks/useApplicationDraft";
import type { ApplicationDefinition, ApplicationDraft } from "@/lib/schemas/application";
import { eligibilityWarnings } from "@/lib/application/eligibility";
import { prefillState, type PrefillContext } from "@/lib/application/prefill";
import { genericDefinition } from "@/lib/mocks/applications";
import {
  ATTACHMENTS_STEP,
  SUBMIT_STEP,
  SUMMARY_STEP,
  canSubmit,
  firstIncompleteStep,
  overallProgress,
  sectionNote,
  summaryNote,
} from "@/lib/application/progress";
import EligibilityAlerts from "./EligibilityAlerts";
import ExportButton from "./ExportButton";
import SectionStep from "./SectionStep";
import StatusStrip from "./StatusStrip";
import SubmitScreen from "./SubmitScreen";
import SummaryStep from "./SummaryStep";
import StepList, { type StepItem } from "./StepList";

export default function ApplicationFlow({
  userId,
  callId,
  call,
  callNumber,
  definition,
  prefill,
  notices,
  institutionMark,
}: {
  userId: string;
  callId: string;
  call: ApplicationDraft["call"];
  callNumber: string | null;
  definition: ApplicationDefinition;
  prefill: PrefillContext | null;
  notices?: ReactNode;
  institutionMark?: ReactNode;
}) {
  const { draft, corrupt, saveState, setAnswer, restore, markReady } = useApplicationDraft({ userId, callId, definition, call, prefill });

  const rest = [callNumber && `nabór ${callNumber}`, "szkic, nic stąd nie trafia do instytucji"].filter(Boolean).join(" · ");
  const description = call.institution ? (
    <>
      {call.institution}
      {institutionMark} · {rest}
    </>
  ) : (
    rest
  );

  if (!draft) {
    return (
      <>
        <PageHeader title={`Wniosek: ${call.title}`} description={description} />
        <Skeleton className="h-96 rounded-card" />
      </>
    );
  }

  return (
    <FlowContent
      draft={draft}
      call={call}
      description={description}
      definition={definition}
      prefill={prefill}
      notices={notices}
      corrupt={corrupt}
      saveState={saveState}
      setAnswer={setAnswer}
      restore={restore}
      markReady={markReady}
    />
  );
}

function FlowContent({
  draft,
  call,
  description,
  definition,
  prefill,
  notices,
  corrupt,
  saveState,
  setAnswer,
  restore,
  markReady,
}: {
  draft: ApplicationDraft;
  call: ApplicationDraft["call"];
  description: ReactNode;
  definition: ApplicationDefinition;
  prefill: PrefillContext | null;
  notices?: ReactNode;
  corrupt: boolean;
  saveState: SaveState;
  setAnswer: (fieldId: string, value: string) => void;
  restore: (fieldId: string) => void;
  markReady: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { answers } = draft;
  const [fallbackStep] = useState(() => firstIncompleteStep(definition, answers));
  const steps: StepItem[] = [
    ...definition.sections.map((s) => ({ id: s.id, title: s.title, note: sectionNote(s, answers) })),
    { id: SUMMARY_STEP, title: "Podsumowanie", note: summaryNote(definition, answers) },
  ];

  const requested = searchParams.get("krok");
  const submitting = requested === SUBMIT_STEP;
  const submittable = canSubmit(definition, draft);
  const showSubmit = submitting && submittable;
  const moved = requested === ATTACHMENTS_STEP;
  const current =
    submitting || moved ? SUMMARY_STEP : steps.some((s) => s.id === requested) ? (requested as string) : fallbackStep;
  const index = steps.findIndex((s) => s.id === current);
  const href = (id: string, fieldId?: string) =>
    `${pathname}?krok=${encodeURIComponent(id)}${fieldId ? `#pole-${fieldId}` : ""}`;
  const go = (id: string) => router.push(href(id));

  const summaryHref = href(SUMMARY_STEP);
  const redirect = moved || (submitting && !submittable);

  useEffect(() => {
    if (redirect) router.replace(summaryHref, { scroll: false });
  }, [redirect, router, summaryHref]);
  const previous = steps[index - 1];
  const next = steps[index + 1];
  const section = definition.sections.find((s) => s.id === current);
  const warnings = prefill ? eligibilityWarnings(definition, prefill) : [];

  return (
    <>
      <PageHeader
        title={`Wniosek: ${call.title}`}
        description={description}
        actions={<ExportButton definition={definition} draft={draft} />}
      />
      <StatusStrip
        deadline={call.deadline}
        progress={overallProgress(definition, answers)}
        saveState={saveState}
        savedAt={draft.savedAt}
        now={new Date()}
      />
      <div className="grid gap-6 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-8">
        <StepList steps={steps} current={current} href={href} />
        <div className="flex min-w-0 flex-col gap-5">
          {notices}
          {corrupt && (
            <Alert tone="warning" title="Zapisanego szkicu nie dało się odczytać">
              Szkic zaczyna się od nowa.
            </Alert>
          )}
          {definition.id === genericDefinition.id && (
            <Alert tone="info" title="Ten nabór nie ma jeszcze własnego wzoru w Grantoo.">
              Pokazujemy części wspólne dla większości wniosków. Limity i załączniki sprawdź w{" "}
              <a href={call.url} target="_blank" rel="noreferrer" className="font-medium text-accent underline underline-offset-4 transition-colors hover:text-accent-hover">
                regulaminie
              </a>
              .
            </Alert>
          )}
          <EligibilityAlerts warnings={warnings} />
          {showSubmit ? (
            <SubmitScreen definition={definition} draft={draft} onEdit={() => go(SUMMARY_STEP)} />
          ) : section ? (
            <SectionStep
              section={section}
              definition={definition}
              answers={answers}
              prefillOf={(fieldId) => {
                const state = prefillState(draft, fieldId);
                const entry = draft.prefilled[fieldId];
                return state && entry ? { source: entry.source, state } : null;
              }}
              onChange={setAnswer}
              onRestore={restore}
              onBack={previous ? () => go(previous.id) : undefined}
              nextLabel={next ? `Dalej: ${next.title}` : undefined}
              onNext={next ? () => go(next.id) : undefined}
            />
          ) : (
            <SummaryStep
              definition={definition}
              draft={draft}
              href={href}
              onBack={previous ? () => go(previous.id) : undefined}
              onSubmit={() => {
                markReady();
                go(SUBMIT_STEP);
              }}
            />
          )}
        </div>
      </div>
    </>
  );
}
