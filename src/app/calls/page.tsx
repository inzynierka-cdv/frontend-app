"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api/client";

export default function CallsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["calls"],
    queryFn: () => apiGet<unknown>("/api/calls"),
  });

  if (isLoading) return <p>Ładowanie…</p>;
  if (error) return <p>Błąd: {error.message}</p>;
  return <pre className="text-xs">{JSON.stringify(data, null, 2)}</pre>;
}