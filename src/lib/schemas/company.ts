import { z } from "zod";
import { isValidNip, isValidRegon } from "@/lib/identifiers";

const nipFormat = /^\d{10}$/;
const regonFormat = /^(\d{9}|\d{14})$/;
const identifierFormat = /^(\d{10}|\d{9}|\d{14})$/;

export const legalFormSchema = z.enum(
  ["JDG", "SC", "SP_JAWNA", "SP_KOMANDYTOWA", "SP_ZOO", "SA", "OTHER"],
  { error: "Wybierz formę prawną" },
);

export const sizeCategorySchema = z.enum(["MICRO", "SMALL", "MEDIUM", "LARGE"]);

// The same 24 codes as app/companies/activity.py (backend) and silver.activity_profile (loader)
export const activityProfileSchema = z.enum([
  "AGRICULTURE", "LIVESTOCK", "AQUACULTURE", "FISHING", "FORESTRY", "FOOD_PROCESSING",
  "MANUFACTURING", "CONSTRUCTION", "ENERGY", "ENVIRONMENT", "TRADE", "TRANSPORT",
  "TOURISM", "IT", "CREATIVE", "PROFESSIONAL", "RESEARCH", "FINANCE",
  "REAL_ESTATE", "HEALTH", "SOCIAL_CARE", "EDUCATION", "SPORT", "PERSONAL_SERVICES",
]);

const requiredNumber = z
  .number({ error: "Podaj liczbę" })
  .min(0, "Nie może być ujemne");

const companyObject = z.object({
  nip: z
    .string()
    .regex(nipFormat, "NIP to 10 cyfr, bez kresek")
    .refine((v) => !nipFormat.test(v) || isValidNip(v), "Niepoprawny NIP – sprawdź cyfry"),
  name: z.string().min(1, "Podaj nazwę"),
  regon: z
    .string()
    .refine((v) => v === "" || regonFormat.test(v), "REGON to 9 albo 14 cyfr")
    .refine((v) => !regonFormat.test(v) || isValidRegon(v), "Niepoprawny REGON – sprawdź cyfry"),
  krs: z.string(),
  legalForm: legalFormSchema,
  street: z.string().min(1, "Wymagane"),
  postalCode: z.string().regex(/^\d{2}-\d{3}$/, "Format 00-000"),
  city: z.string().min(1, "Wymagane"),
  voivodeship: z.string().min(1, "Wybierz województwo"),
  pkdMain: z.string().min(1, "Wymagane"),
  // Every PKD code from the registry lookup; not edited in the form, used by the call matching
  pkd: z.array(z.string()).optional(),
  // Lines of business: suggested from PKD by the registry lookup, corrected by the user; used by the matching
  activityProfiles: z.array(activityProfileSchema).optional(),
  startedOn: z.string(),
  // TERYT code of the seat's municipality (7 digits): from CEIDG, or chosen in the form; places the company for
  // calls limited to some counties or municipalities and for the regional aid map
  seatTeryt: z.string().regex(/^(\d{7})?$/, "Wybierz gminę z listy").optional(),

  employees: requiredNumber,
  turnoverEur: requiredNumber,
  balanceSheetEur: requiredNumber,
  turnoverPrevEur: requiredNumber,
  balancePrevEur: requiredNumber,
  hasLinkedEnterprises: z.boolean(),
  linkedEnterprisesNote: z.string(),
});

export const companySchema = companyObject.refine(
  (company) => !company.hasLinkedEnterprises || company.linkedEnterprisesNote.trim().length > 0,
  { message: "Napisz, kto ma ponad 25%", path: ["linkedEnterprisesNote"] },
);

export type CompanyInput = z.infer<typeof companySchema>;
export type LegalForm = z.infer<typeof legalFormSchema>;
export type SizeCategory = z.infer<typeof sizeCategorySchema>;
export type ActivityProfile = z.infer<typeof activityProfileSchema>;


export const companyLookupSchema = companyObject.pick({
  nip: true, name: true, regon: true, krs: true, legalForm: true,
  street: true, postalCode: true, city: true, voivodeship: true, pkdMain: true, pkd: true, activityProfiles: true, startedOn: true,
  seatTeryt: true,
});
export type CompanyLookup = z.infer<typeof companyLookupSchema>;
export type CompanyPrefill = Partial<CompanyLookup>;

export const identifierSchema = z
  .string()
  .regex(identifierFormat, "Podaj NIP (10 cyfr) lub REGON (9 albo 14 cyfr)")
  .refine(
    (v) => !identifierFormat.test(v) || (v.length === 10 ? isValidNip(v) : isValidRegon(v)),
    "Ten numer nie jest poprawnym NIP ani REGON. Sprawdź cyfry.",
  );