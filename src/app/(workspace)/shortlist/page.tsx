"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { useShortlist, useShortlistChange } from "@/hooks/useShortlist";
import CallCard from "@/components/calls/CallCard";
import { splitByAvailability, unavailableMessage } from "@/components/shortlist/available";
import Alert from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Icon from "@/components/ui/Icon";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { cx } from "@/components/ui/cx";
import type { CallFilters } from "@/lib/schemas/call";
import type { ShortlistStatus } from "@/lib/schemas/shortlist";

const noFilters: CallFilters = { q: "", region: "", pkd: "", supportForm: "", eligibility: "" };

const tabs: { status: ShortlistStatus; label: string; empty: string }[] = [
  { status: "SAVED", label: "Zapisane", empty: "Oznacz nabór gwiazdką na liście, żeby wrócił tutaj." },
  { status: "LATER", label: "Na później", empty: "Odkładaj nabory przyciskiem „Na później”." },
];

function ShortlistSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-10 w-64" />
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-card" />
        <Skeleton className="h-64 rounded-card" />
      </div>
    </div>
  );
}

function ShortlistContent() {
  const [tab, setTab] = useState<ShortlistStatus>("SAVED");
  const shortlist = useShortlist();
  const calls = useQuery({
    queryKey: queryKeys.calls.list(noFilters),
    queryFn: () => api.calls.list(noFilters),
  });
  const change = useShortlistChange();

  if (shortlist.isPending || calls.isPending) return <ShortlistSkeleton />;
  if (shortlist.isError || calls.isError) return <Alert tone="danger">Nie udało się wczytać shortlisty.</Alert>;

  const callsById = new Map(calls.data.map((call) => [call.id, call]));
  const { available, missing } = splitByAvailability(shortlist.data, new Set(callsById.keys()));
  const count = (status: ShortlistStatus) =>
    available.filter((item) => item.status === status).length;

  function removeMissing() {
    for (const item of missing) change.mutate({ callId: item.callId, update: null });
  }

  const visible = available
    .filter((item) => item.status === tab)
    .sort(
      (a, b) =>
        Number(b.starred) - Number(a.starred) || b.updatedAt.localeCompare(a.updatedAt),
    );

  const current = tabs.find((t) => t.status === tab) ?? tabs[0];

  return (
    <>
      <div role="group" aria-label="Widok shortlisty" className="inline-flex rounded-control border border-line bg-surface-muted p-1">
        {tabs.map((t) => (
          <button
            key={t.status}
            type="button"
            onClick={() => setTab(t.status)}
            aria-pressed={tab === t.status}
            className={cx(
              "h-8 rounded-[6px] px-3 text-sm font-medium tabular-nums transition-[background-color,color,box-shadow] duration-150 ease-out",
              tab === t.status ? "bg-surface text-ink shadow-card ring-1 ring-line" : "text-ink-muted hover:text-ink",
            )}
          >
            {t.label} ({count(t.status)})
          </button>
        ))}
      </div>

      <div className="mt-6">
        {visible.length === 0 ? (
          <EmptyState
            icon="bookmark"
            title="Nic tu jeszcze nie ma"
            description={current.empty}
            action={
              <ButtonLink href="/calls" variant="secondary">
                Przeglądaj nabory
              </ButtonLink>
            }
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {visible.map((item) => {
              const call = callsById.get(item.callId);
              return call ? <CallCard key={call.id} call={call} /> : null;
            })}
          </div>
        )}
      </div>

      {missing.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-control border border-line px-4 py-2.5">
          <p className="flex min-w-0 items-center gap-2 text-sm text-ink-muted">
            <Icon name="info" className="size-4 shrink-0 text-ink-subtle" />
            {unavailableMessage(missing.length)}
          </p>
          <button
            type="button"
            onClick={removeMissing}
            disabled={change.isPending}
            className="rounded-control py-1 text-sm font-medium text-accent underline-offset-4 hover:underline disabled:opacity-50"
          >
            Usuń z shortlisty
          </button>
        </div>
      )}
    </>
  );
}

export default function ShortlistPage() {
  return (
    <>
      <PageHeader
        title="Shortlista"
        description="Nabory zapisane i odłożone na później. Te oznaczone gwiazdką są na górze listy."
      />
      <ShortlistContent />
    </>
  );
}
