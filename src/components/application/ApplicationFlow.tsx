"use client";

import type { ReactNode } from "react";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { useApplicationDraft } from "@/hooks/useApplicationDraft";
import type { ApplicationDefinition, ApplicationDraft } from "@/lib/schemas/application";
import type { PrefillContext } from "@/lib/application/prefill";
import ApplicationFlowContent from "./ApplicationFlowContent";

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
    <ApplicationFlowContent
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
