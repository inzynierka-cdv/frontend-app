import { z } from "zod";

export const legalFormSchema = z.enum(
  ["JDG", "SC", "SP_JAWNA", "SP_KOMANDYTOWA", "SP_ZOO", "SA", "OTHER"],
  { error: "Wybierz formę prawną" },
);

export const sizeCategorySchema = z.enum(["MICRO", "SMALL", "MEDIUM", "LARGE"]);

const requiredNumber = z
  .number({ error: "Podaj liczbę" })
  .min(0, "Nie może być ujemne");

export const companySchema = z.object({
  nip: z.string().regex(/^\d{10}$/, "NIP to 10 cyfr, bez kresek"),
  name: z.string().min(1, "Podaj nazwę"),
  regon: z.string(),
  krs: z.string(),
  legalForm: legalFormSchema,
  street: z.string().min(1, "Wymagane"),
  postalCode: z.string().regex(/^\d{2}-\d{3}$/, "Format 00-000"),
  city: z.string().min(1, "Wymagane"),
  voivodeship: z.string().min(1, "Wybierz województwo"),
  pkdMain: z.string().min(1, "Wymagane"),

  employees: requiredNumber,
  turnoverEur: requiredNumber,
  balanceSheetEur: requiredNumber,
  hasLinkedEnterprises: z.boolean(),
});

export type CompanyInput = z.infer<typeof companySchema>;
export type LegalForm = z.infer<typeof legalFormSchema>;
export type SizeCategory = z.infer<typeof sizeCategorySchema>;


export const companyLookupSchema = companySchema.pick({
  nip: true, name: true, regon: true, krs: true, legalForm: true,
  street: true, postalCode: true, city: true, voivodeship: true, pkdMain: true,
});
export type CompanyLookup = z.infer<typeof companyLookupSchema>;
export type CompanyPrefill = Partial<CompanyLookup>;

export const identifierSchema = z
  .string()
  .regex(/^(\d{10}|\d{9}|\d{14})$/, "Podaj NIP (10 cyfr) lub REGON (9 albo 14 cyfr)");