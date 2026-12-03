import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/api";
import { ApiError } from "@/api/http";

export function createQueryClient() {
  const signOutOnUnauthorized = (error: unknown) => {
    if (error instanceof ApiError && error.status === 401) client.setQueryData(queryKeys.auth.me, null);
  };

  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: signOutOnUnauthorized }),
    mutationCache: new MutationCache({ onError: signOutOnUnauthorized }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
      },
    },
  });

  return client;
}
