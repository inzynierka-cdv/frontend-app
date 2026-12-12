import { callsApi } from "./clients/calls";
import { companiesApi } from "./clients/companies";
import { authApi } from "./clients/auth";
import { shortlistApi } from "./clients/shortlist";
import { preferencesApi } from "./clients/preferences";
import mockCalls from "@/lib/mocks/calls.json";

export const api = {
  calls: { ...callsApi, list: async (filters) => { const data = mockCalls.data.filter((c) => c.title.toLowerCase().includes(filters.q.trim().toLowerCase())); return { ...mockCalls, data, total: data.length }; }, all: async () => mockCalls.data, get: async (id: string) => mockCalls.data.find((c) => c.id === id) ?? null } as typeof callsApi,
  companies: companiesApi,
  auth: authApi,
  shortlist: shortlistApi,
  preferences: preferencesApi,
};

export { queryKeys } from "./query-keys";
export type { ApiError } from "./http";