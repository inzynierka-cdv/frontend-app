"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import type { ShortlistItem, ShortlistUpdate } from "@/lib/schemas/shortlist";
import { applyShortlistChange } from "@/lib/shortlist";

export function useShortlist() {
  return useQuery({
    queryKey: queryKeys.shortlist.all,
    queryFn: () => api.shortlist.list(),
  });
}

type Change = { callId: string; update: ShortlistUpdate | null };
type Context = { previous?: ShortlistItem[] };

export function useShortlistChange() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, Change, Context>({
    mutationFn: async ({ callId, update }) => {
      if (update) {
        await api.shortlist.upsert(callId, update);
      } else {
        await api.shortlist.remove(callId);
      }
    },
    onMutate: async ({ callId, update }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.shortlist.all });
      const previous = queryClient.getQueryData<ShortlistItem[]>(queryKeys.shortlist.all);
      queryClient.setQueryData<ShortlistItem[]>(queryKeys.shortlist.all, (items = []) =>
        applyShortlistChange(items, callId, update),
      );
      return { previous };
    },
    onError: (_error, _change, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.shortlist.all, context.previous);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.shortlist.all }),
  });
}