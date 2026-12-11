"use client";

import { Suspense, useMemo } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import ApplicationFlow from "@/components/application/ApplicationFlow";
import ExportButton from "@/components/application/ExportButton";
import RetryAlert from "@/components/application/RetryAlert";
import AiMark, { aiKind } from "@/components/calls/AiMark";
import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { readStoredDraft } from "@/hooks/useApplicationDraft";
import { useMe } from "@/hooks/useMe";
import { callNumberFor, definitionFor } from "@/lib/application/match";
import type { PrefillContext } from "@/lib/application/prefill";
import { applicationDefinitions, genericDefinition } from "@/lib/mocks/applications";

export default function ApplyPage() {
  return (
    <Suspense fallback={null}>
      <ApplyContent />
    </Suspense>
  );
}

function ApplyContent() {
  const { id } = useParams<{ id: string }>();
  const me = useMe();
  const calls = useQuery({ queryKey: queryKeys.calls.detail(id), queryFn: () => api.calls.get(id) });
  const company = useQuery({ queryKey: queryKeys.companies.me, queryFn: () => api.companies.get(), retry: 1 });
  const preferences = useQuery({ queryKey: queryKeys.preferences.all, queryFn: () => api.preferences.get(), retry: 1 });

  const call = calls.data && calls.data.status !== "closed" ? calls.data : undefined;
  const userId = me.data?.id;
  const unavailable = !call && (calls.isSuccess || calls.isError || calls.failureCount > 0);
  const stored = useMemo(() => (unavailable && userId ? readStoredDraft(userId, id).draft : null), [unavailable, userId, id]);

  const definition = useMemo(() => {
    if (call) return definitionFor(call);
    if (stored) return applicationDefinitions.find((d) => d.id === stored.definitionId) ?? genericDefinition;
    return null;
  }, [call, stored]);
  const snapshot = useMemo(
    () =>
      call
        ? { title: call.title, institution: call.institution, deadline: call.closesAt ?? call.deadline, url: call.url }
        : (stored?.call ?? null),
    [call, stored],
  );
  const callNumber = call && definition ? callNumberFor(call, definition) : (definition?.callNumber ?? null);

  const profileFailed = [company, preferences].filter((q) => q.isError || q.failureCount > 0);
  const settled = [company, preferences].every((q) => !q.isPending || q.failureCount > 0);
  const email = me.data?.email ?? null;
  const prefill = useMemo<PrefillContext | null>(
    () => (settled ? { company: company.data ?? null, preferences: preferences.data ?? null, email } : null),
    [settled, company.data, preferences.data, email],
  );

  if (calls.isSuccess && !call && stored && definition) {
    return (
      <>
        <PageHeader
          title={`Wniosek: ${stored.call.title}`}
          description={`${stored.call.institution} · szkic zapisany w tej przeglądarce`}
        />
        <EmptyState
          icon="info"
          title={calls.data ? "Nabór jest zamknięty" : "Nie ma już tego naboru"}
          description="Szkicu nie można już edytować. Wyeksportuj go, żeby zachować treść odpowiedzi."
          action={
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <ExportButton definition={definition} draft={stored} primary />
              <ButtonLink href="/calls" variant="secondary">
                Lista naborów
              </ButtonLink>
            </div>
          }
        />
      </>
    );
  }

  if (calls.isSuccess && !call) {
    return (
      <>
        <PageHeader title="Wniosek" />
        <EmptyState
          icon="search"
          title="Nie ma takiego naboru"
          description="Nabór mógł się zakończyć. Wróć do listy i wybierz konkurs jeszcze raz."
          action={
            <ButtonLink href="/calls" variant="secondary">
              Lista naborów
            </ButtonLink>
          }
        />
      </>
    );
  }

  const profileNotice =
    call && profileFailed.length > 0 ? (
      <RetryAlert
        tone="info"
        retrying={profileFailed.some((q) => q.isFetching)}
        onRetry={() => profileFailed.forEach((q) => q.refetch())}
      >
        Nie udało się wczytać{" "}
        {profileFailed.length === 2
          ? "profilu firmy ani preferencji"
          : profileFailed[0] === company
            ? "profilu firmy"
            : "preferencji"}{" "}
        – pola nie zostały wypełnione automatycznie
      </RetryAlert>
    ) : null;
  const offlineNotice = !call ? (
    <RetryAlert tone="warning" retrying={calls.isFetching} onRetry={() => calls.refetch()}>
      Nie udało się połączyć z serwerem. Pokazujemy szkic zapisany w przeglądarce – dane naboru mogą być nieaktualne
    </RetryAlert>
  ) : null;

  if (calls.isError && !stored) {
    return (
      <>
        <PageHeader title="Wniosek" />
        <RetryAlert tone="danger" title="Nie udało się wczytać naboru" retrying={calls.isFetching} onRetry={() => calls.refetch()}>
          Formularz pokażemy, gdy połączenie z serwerem wróci.
        </RetryAlert>
      </>
    );
  }

  if (!definition || !snapshot || !me.data) {
    return (
      <>
        <PageHeader title="Wniosek" />
        <Skeleton className="h-96 rounded-card" />
      </>
    );
  }

  return (
    <ApplicationFlow
      userId={me.data.id}
      callId={id}
      call={snapshot}
      callNumber={callNumber}
      definition={definition}
      prefill={prefill}
      notices={offlineNotice ?? profileNotice}
      institutionMark={call && <AiMark kind={aiKind(call, "institution")} />}
    />
  );
}
