"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { useCallFilters } from "@/stores/callFilters";
import CallCard from "@/components/calls/CallCard";
import CallFiltersBar from "@/components/calls/CallFiltersBar";
import Pagination from "@/components/calls/Pagination";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { cx } from "@/components/ui/cx";

export default function CallsPage() {
  const filters = useCallFilters((state) => state.filters);
  const page = useCallFilters((state) => state.page);
  const setPage = useCallFilters((state) => state.setPage);
  const reset = useCallFilters((state) => state.reset);
  const hasFilters = Object.values(filters).some((value) => value !== "");

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: queryKeys.calls.list(filters, page),
    queryFn: () => api.calls.list(filters, page),
    placeholderData: keepPreviousData,
  });
  const refreshing = isFetching && !isPending;
  const calls = data?.data;

  function goTo(next: number) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <PageHeader
        title="Nabory"
        description="Aktualne nabory. Gwiazdka zostawia konkurs na shortliście, a „Złóż wniosek” otwiera ścieżkę dokumentów."
      />
      <CallFiltersBar />

      <div className="mt-4 mb-3 flex min-h-8 items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-ink-muted tabular-nums">
          {data && (
            <>
              Znaleziono: <span className="font-medium text-ink">{data.total}</span>
            </>
          )}
        </p>
        <Button variant="ghost" size="sm" onClick={reset} disabled={!hasFilters}>
          Wyczyść
        </Button>
      </div>

      {isPending && (
        <div aria-busy="true" className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-64 rounded-card" />
          ))}
        </div>
      )}

      {isError && (
        <Alert tone="danger" title="Nie udało się wczytać naborów.">
          {error.message}
        </Alert>
      )}

      {data && data.total === 0 && (
        <EmptyState
          icon="search"
          title="Brak naborów dla wybranych filtrów"
          description="Zmień albo wyczyść filtry, żeby zobaczyć więcej wyników."
          action={
            <Button variant="secondary" onClick={reset}>
              Wyczyść filtry
            </Button>
          }
        />
      )}

      {calls && calls.length > 0 && (
        <>
          <div
            aria-busy={refreshing}
            className={cx(
              "grid gap-4 transition-opacity duration-150 ease-out lg:grid-cols-2",
              refreshing && "opacity-60",
            )}
          >
            {calls.map((call) => (
              <CallCard key={call.id} call={call} />
            ))}
          </div>
          <Pagination page={data.page} lastPage={data.lastPage} onChange={goTo} disabled={refreshing} />
        </>
      )}

      {data && data.total > 0 && data.data.length === 0 && (
        <EmptyState
          icon="search"
          title="Ta strona jest już pusta"
          description="Lista naborów zmieniła się od ostatniego wczytania."
          action={
            <Button variant="secondary" onClick={() => goTo(1)}>
              Wróć na pierwszą stronę
            </Button>
          }
        />
      )}
    </>
  );
}
