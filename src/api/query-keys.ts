import type { CallFilters } from "@/lib/schemas/call";

const callsAll = ["calls"] as const;

export const queryKeys = {
  calls: {
    all: callsAll,
    lists: () => [...callsAll, "list"] as const,
    list: (filters?: CallFilters, page = 1) => [...callsAll, "list", filters ?? {}, page] as const,
    every: () => [...callsAll, "every"] as const,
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
  dictionaries: {
    teryt: (q: string) => ["dictionaries", "teryt", q] as const,
    terytUnit: (code: string) => ["dictionaries", "teryt", "unit", code] as const,
  },
} as const;