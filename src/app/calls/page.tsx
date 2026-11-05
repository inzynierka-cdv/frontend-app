"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { useCallFilters } from "@/stores/callFilters";
import CallCard from "@/components/calls/CallCard";
import CallFiltersBar from "@/components/calls/CallFiltersBar";

export default function CallsPage() {
  const filters = useCallFilters((state) => state.filters);

  const { data, isPending, isError, error } = useQuery({
    queryKey: queryKeys.calls.list(filters),
    queryFn: () => api.calls.list(filters),
    placeholderData: keepPreviousData, // przy zmianie filtrów nie migaj pustą listą
  });

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Nabory</h1>
      <CallFiltersBar />

      {isPending && <p>Ładowanie…</p>}
      {isError && <p>Błąd: {error.message}</p>}

      {data && (
        <>
          <p className="mb-2 text-sm">Znaleziono: {data.length}</p>
          {data.length === 0 && <p>Brak naborów dla wybranych filtrów.</p>}
          <div className="grid gap-3">
            {data.map((call) => (
              <CallCard key={call.id} call={call} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}