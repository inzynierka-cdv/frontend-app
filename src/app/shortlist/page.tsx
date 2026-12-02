"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { useShortlist } from "@/hooks/useShortlist";
import CallCard from "@/components/calls/CallCard";
import type { CallFilters } from "@/lib/schemas/call";
import type { ShortlistStatus } from "@/lib/schemas/shortlist";

const noFilters: CallFilters = { q: "", region: "", pkd: "", supportForm: "", eligibility: "" };

const tabs: { status: ShortlistStatus; label: string }[] = [
  { status: "SAVED", label: "Zapisane" },
  { status: "LATER", label: "Na później" },
];

export default function ShortlistPage() {
  const [tab, setTab] = useState<ShortlistStatus>("SAVED");
  const shortlist = useShortlist();
  const calls = useQuery({
    queryKey: queryKeys.calls.list(noFilters),
    queryFn: () => api.calls.list(noFilters),
  });

  if (shortlist.isPending || calls.isPending) return <p>Ładowanie…</p>;
  if (shortlist.isError || calls.isError) return <p>Nie udało się wczytać shortlisty.</p>;

  const callsById = new Map(calls.data.map((call) => [call.id, call]));
  const count = (status: ShortlistStatus) =>
    shortlist.data.filter((item) => item.status === status).length;

  const visible = shortlist.data
    .filter((item) => item.status === tab)
    .sort(
      (a, b) =>
        Number(b.starred) - Number(a.starred) || b.updatedAt.localeCompare(a.updatedAt),
    );

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Shortlista</h1>

      <div className="mb-4 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.status}
            type="button"
            onClick={() => setTab(t.status)}
            className={`border px-3 py-1 ${tab === t.status ? "bg-gray-200 font-medium" : ""}`}
          >
            {t.label} ({count(t.status)})
          </button>
        ))}
      </div>

      {visible.length === 0 && <p>Brak naborów w tej zakładce.</p>}

      <div className="grid gap-3">
        {visible.map((item) => {
          const call = callsById.get(item.callId);
          return call ? <CallCard key={call.id} call={call} /> : null;
        })}
      </div>
    </div>
  );
}