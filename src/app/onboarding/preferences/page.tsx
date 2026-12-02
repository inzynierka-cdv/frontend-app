"use client";

import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import PreferencesForm from "@/components/preferences/PreferencesForm";

export default function PreferencesPage() {
  const { data, isPending, isError } = useQuery({
    queryKey: queryKeys.preferences.all,
    queryFn: () => api.preferences.get(),
  });

  if (isPending) return <p>Ładowanie…</p>;
  if (isError) return <p>Nie udało się wczytać preferencji.</p>;

  return <PreferencesForm initial={data} />;
}