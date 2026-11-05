import type { Call, CallFilters } from "@/lib/schemas/call";
import { mockCalls } from "@/lib/mocks/calls";

function matches(call: Call, f: CallFilters): boolean {
  if (f.q && !call.title.toLowerCase().includes(f.q.toLowerCase())) return false;
  // nabór dla całej Polski (regions = null) pasuje do każdego regionu
  if (f.region && call.regions !== null && !call.regions.includes(f.region)) return false;
  if (f.supportForm && call.supportForm !== f.supportForm) return false;
  if (f.eligibility && call.eligibility !== f.eligibility) return false;
  return true;
}

export const callsApi = {
  list: async (filters: CallFilters): Promise<Call[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300)); // udajemy opóźnienie sieci
    return mockCalls.filter((call) => matches(call, filters));
  },
  //  jakbackendbedzie:
  // list: (filters: CallFilters) => http.get<Call[]>("/api/calls", filters),
};