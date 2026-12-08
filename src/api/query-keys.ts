import type { CallFilters } from "@/lib/schemas/call";

const callsAll = ["calls"] as const;

export const queryKeys = {
  calls: {
    all: callsAll,
    lists: () => [...callsAll, "list"] as const,
    list: (filters?: CallFilters) => [...callsAll, "list", filters ?? {}] as const,
    detail: (id: string) => [...callsAll, "detail", id] as const,
  },
  auth: {
    me: ["auth", "me"] as const,
  },
  shortlist: {
    all: ["shortlist"] as const,
  },
  preferences: {
    all: ["preferences"] as const,
  },
  companies: {
    me: ["companies", "me"] as const,
  },
} as const;