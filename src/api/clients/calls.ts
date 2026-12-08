import type { Call, CallDetail, CallFilters } from "@/lib/schemas/call";
import { ApiError, http } from "../http";

const normalizePkd = (code: string) => code.replace(/\./g, "").trim().toUpperCase();

function matches(call: Call, f: CallFilters): boolean {
  const q = f.q.trim().toLowerCase();
  if (q && !call.title.toLowerCase().includes(q)) return false;
  const nationwide = call.regions === null || call.regions.includes("country");
  if (f.region && !nationwide && !call.regions?.includes(f.region)) return false;
  if (f.pkd && call.pkd !== null) {
    const prefix = normalizePkd(f.pkd);
    if (!call.pkd.some((code) => normalizePkd(code).startsWith(prefix))) return false;
  }
  if (f.supportForm && call.supportForm !== f.supportForm) return false;
  if (f.eligibility && call.eligibility !== f.eligibility) return false;
  return true;
}

export const callsApi = {
  list: async (filters: CallFilters): Promise<Call[]> => {
    const calls = await http.get<Call[]>("/calls");
    return calls.filter((call) => matches(call, filters));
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