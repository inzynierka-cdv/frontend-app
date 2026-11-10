import type { CallFilters } from "@/lib/schemas/call";

const callsAll = ["calls"] as const;

export const queryKeys = {
  calls: {
    all: callsAll,
    lists: () => [...callsAll, "list"] as const,
    list: (filters?: CallFilters) => [...callsAll, "list", filters ?? {}] as const,
  },
  auth: {
    me: ["auth", "me"] as const,
  },
} as const;