"use client";

import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";

export function useMe() {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: () => api.auth.me(),
    retry: false,
  });
}