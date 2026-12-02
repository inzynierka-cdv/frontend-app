import { z } from "zod";

export const supportFormSchema = z.enum([
  "GRANT",
  "LUMP_SUM",
  "CASCADE_GRANT",
  "LOAN",   
  "VOUCHER",
  "OTHER",
]);

export const eligibilitySchema = z.enum(["ELIGIBLE", "MAYBE", "NOT_ELIGIBLE"]);

export const callSchema = z.object({
  id: z.string(),
  title: z.string(),
  institution: z.string(),
  supportForm: supportFormSchema,
  amountMin: z.number().nullable(),
  amountMax: z.number().nullable(),
  currency: z.enum(["PLN", "EUR"]),
  deadline: z.string(),
  regions: z.array(z.string()).nullable(),
  pkd: z.array(z.string()).nullable(),
  url: z.string(),
  eligibility: eligibilitySchema,
});

export type Call = z.infer<typeof callSchema>;
export type SupportForm = z.infer<typeof supportFormSchema>;
export type Eligibility = z.infer<typeof eligibilitySchema>;

export type CallFilters = {
  q: string;
  region: string;
  pkd: string;
  supportForm: SupportForm | "";
  eligibility: Eligibility | "";
};