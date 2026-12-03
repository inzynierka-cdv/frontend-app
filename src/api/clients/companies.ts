import { ApiError, http } from "../http";
import type { components } from "../generated/schema";
import type { CompanyInput, CompanyPrefill } from "@/lib/schemas/company";
import { mockRegistry } from "@/lib/mocks/companies";
import { toCompanyPrefill } from "../mappers/companies";

export type CreatedCompany = CompanyInput & { id: string };

type CompanyLookupResponse = components["schemas"]["CompanyLookupResponse"];

const useMocks = process.env.NEXT_PUBLIC_USE_MOCKS === "true";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const mockApi = {
  lookup: async (identifier: string): Promise<CompanyPrefill> => {
    await delay(600);
    const company = Object.values(mockRegistry).find(
      (c) => c.nip === identifier || c.regon === identifier,
    );
    if (!company) throw new ApiError(404, null, "Nie znaleziono firmy");
    return company;
  },
  create: async (body: CompanyInput): Promise<CreatedCompany> => {
    await delay(400);
    return { id: "mock-1", ...body };
  },
};

const realApi = {
  lookup: async (identifier: string): Promise<CompanyPrefill> => {
    const data = await http.get<CompanyLookupResponse>("/companies/lookup", { identifier });
    return toCompanyPrefill(data);
  },
  create: mockApi.create,
};

export const companiesApi = useMocks ? mockApi : realApi;