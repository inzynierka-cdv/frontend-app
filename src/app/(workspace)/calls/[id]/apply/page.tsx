"use client";

import { Suspense, useMemo } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import ApplicationFlow from "@/components/application/ApplicationFlow";
import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { useMe } from "@/hooks/useMe";
import { definitionFor, extractCallNumbers } from "@/lib/application/match";
import type { PrefillContext } from "@/lib/application/prefill";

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
  const definition = useMemo(() => (call ? definitionFor(call) : null), [call]);
  const snapshot = useMemo(
    () =>
      call
        ? { title: call.title, institution: call.institution, deadline: call.closesAt ?? call.deadline, url: call.url }
        : null,
    [call],
  );
  const callNumber = call
    ? (definition?.callNumber ?? extractCallNumbers([call.measure, call.title].filter(Boolean).join(" "))[0] ?? null)
    : null;

  const settled = !company.isPending && !preferences.isPending;
  const email = me.data?.email ?? null;
  const prefill = useMemo<PrefillContext | null>(
    () => (settled ? { company: company.data ?? null, preferences: preferences.data ?? null, email } : null),
    [settled, company.data, preferences.data, email],
  );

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

  if (!call || !definition || !snapshot || !me.data) {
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
    />
  );
}
