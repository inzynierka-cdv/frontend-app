import type { CallDetail, CallFilters, CallPage } from "@/lib/schemas/call";
import { ApiError, http } from "../http";

export const CALLS_PER_PAGE = 20;
// The backend's upper limit for perPage
const MAX_PER_PAGE = 100;

// Filtering, matching and paging happen in the backend: the panel filters go as query parameters
function query(filters: CallFilters, page: number, perPage: number) {
  return {
    q: filters.q.trim() || undefined,
    region: filters.region || undefined,
    pkd: filters.pkd.trim() || undefined,
    supportForm: filters.supportForm || undefined,
    eligibility: filters.eligibility || undefined,
    page,
    perPage,
  };
}

const noFilters: CallFilters = { q: "", region: "", pkd: "", supportForm: "", eligibility: "" };

export const callsApi = {
  list: (filters: CallFilters, page = 1, perPage = CALLS_PER_PAGE): Promise<CallPage> =>
    http.get<CallPage>("/calls", query(filters, page, perPage)),
  // Every open call, page after page: for views that look calls up by id across the whole list
  all: async (filters: CallFilters = noFilters): Promise<CallPage["data"]> => {
    const first = await callsApi.list(filters, 1, MAX_PER_PAGE);
    const rest = await Promise.all(
      Array.from({ length: first.lastPage - 1 }, (_, i) => callsApi.list(filters, i + 2, MAX_PER_PAGE)),
    );
    return [first, ...rest].flatMap((page) => page.data);
  },
  get: async (id: string): Promise<CallDetail | null> => {
    try {
      return await http.get<CallDetail>(`/calls/${encodeURIComponent(id)}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
};
