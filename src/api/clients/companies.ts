import { ApiError } from "../http";
import type { CompanyInput, CompanyLookup } from "@/lib/schemas/company";
import { mockRegistry } from "@/lib/mocks/companies";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const companiesApi = {
  // GET /api/companies/lookup?nip=...
  lookup: async (nip: string): Promise<CompanyLookup> => {
    await delay(600);
    const company = mockRegistry[nip];
    if (!company) throw new ApiError(404, null, "Nie znaleziono firmy o tym NIP");
    return company;
  },

  // POST /api/companies
  create: async (body: CompanyInput): Promise<CompanyInput & { id: string }> => {
    await delay(400);
    console.log("POST /api/companies", body);
    return { id: "mock-1", ...body };
  },

  // backend
  // lookup: (nip: string) => http.get<CompanyLookup>("/api/companies/lookup", { nip }),
  // create: (body: CompanyInput) => http.post<CompanyInput & { id: string }>("/api/companies", body),
};