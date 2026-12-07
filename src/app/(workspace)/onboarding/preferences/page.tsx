"use client";

import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import PreferencesForm from "@/components/preferences/PreferencesForm";
import PageHeader from "@/components/ui/PageHeader";
import Alert from "@/components/ui/Alert";
import Skeleton from "@/components/ui/Skeleton";

function PreferencesSkeleton() {
  return (
    <div aria-busy="true">
      <div className="mb-8 flex flex-col gap-3">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      {[0, 1].map((i) => (
        <div key={i} className="grid gap-x-10 gap-y-4 border-t border-line py-8 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-64 rounded-card" />
        </div>
      ))}
    </div>
  );
}

export default function PreferencesPage() {
  const { data, isPending, isError } = useQuery({
    queryKey: queryKeys.preferences.all,
    queryFn: () => api.preferences.get(),
  });

  if (isPending) return <PreferencesSkeleton />;
  if (isError) {
    return (
      <>
        <PageHeader title="Preferencje" />
        <Alert tone="danger">Nie udało się wczytać preferencji.</Alert>
      </>
    );
  }

  return <PreferencesForm initial={data} />;
}
