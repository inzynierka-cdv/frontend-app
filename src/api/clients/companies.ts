import { ApiError, http } from "../http";
import type { components } from "../generated/schema";
import type { CompanyInput, CompanyPrefill } from "@/lib/schemas/company";
import { mockRegistry } from "@/lib/mocks/companies";
import { toCompanyPrefill } from "../mappers/companies";

export type CompanyRegistryMeta = {
  status: string | null;
  vatStatus: string | null;
  sources: string[];
  fetchedAt: string | null;
};

export type CompanyProfile = CompanyInput & CompanyRegistryMeta & { sizeCategory: string };

export type CompanyLookupResult = {
  prefill: CompanyPrefill;
  registry: CompanyRegistryMeta;
};

type CompanyLookupResponse = components["schemas"]["CompanyLookupResponse"] & {
  started_on?: string | null;
};

const useMocks = process.env.NEXT_PUBLIC_USE_MOCKS === "true";

const emptyRegistry: CompanyRegistryMeta = {
  status: null,
  vatStatus: null,
  sources: [],
  fetchedAt: null,
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function registryFromLookup(data: CompanyLookupResponse): CompanyRegistryMeta {
  return {
    status: data.status ?? null,
    vatStatus: data.vat_status ?? null,
    sources: data.sources ?? [],
    fetchedAt: data.fetched_at ?? null,
  };
}

const mockApi = {
  lookup: async (identifier: string): Promise<CompanyLookupResult> => {
    await delay(600);
    const company = Object.values(mockRegistry).find(
      (c) => c.nip === identifier || c.regon === identifier,
    );
    if (!company) throw new ApiError(404, null, "Nie znaleziono firmy");
    return { prefill: company, registry: emptyRegistry };
  },
  get: async (): Promise<CompanyProfile | null> => {
    await delay(200);
    return null;
  },
  save: async (body: CompanyInput & Partial<CompanyRegistryMeta>): Promise<CompanyProfile> => {
    await delay(400);
    return { ...emptyRegistry, ...body, sizeCategory: "SMALL" };
  },
  clear: async (): Promise<void> => {
    await delay(200);
  },
};

const realApi = {
  lookup: async (identifier: string): Promise<CompanyLookupResult> => {
    const data = await http.get<CompanyLookupResponse>("/companies/lookup", { identifier });
    return { prefill: toCompanyPrefill(data), registry: registryFromLookup(data) };
  },
  get: async (): Promise<CompanyProfile | null> => {
    try {
      return await http.get<CompanyProfile>("/companies/me");
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
  save: (body: CompanyInput & Partial<CompanyRegistryMeta>) => http.put<CompanyProfile>("/companies/me", body),
  clear: () => http.delete<void>("/companies/me"),
};

export const companiesApi = useMocks ? mockApi : realApi;
