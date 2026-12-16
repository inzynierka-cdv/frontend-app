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

// One answer of the backend matching model, most important first (exclusions, then unknowns).
export const matchReasonSchema = z.object({
  code: z.string(),
  outcome: z.enum(["PASS", "FAIL", "UNKNOWN", "INFO"]),
  strictness: z.enum(["hard", "soft"]),
  message: z.string(),
  // The sentence of the regulamin or the criteria the call's fact was quoted from, and that document's address
  evidence: z.string().nullable().optional(),
  documentUrl: z.string().nullable().optional(),
});

// Fields whose value AI extracted from the call's text; "amount" covers amountMin, amountMax and currency
export const aiFieldSchema = z.enum([
  "institution",
  "supportForm",
  "budgetPln",
  "amount",
  "regions",
  "pkd",
  "activityProfiles",
  "themes",
  "groups",
  "beneficiaries",
  "costTypes",
  "areas",
]);
// "document": quoted from the regulamin or the criteria, "llm": read from the call's text,
// "inferred": guessed from the description because the call does not say
export const aiKindSchema = z.enum(["document", "llm", "inferred"]);

export const callSchema = z.object({
  id: z.string(),
  title: z.string(),
  institution: z.string(),
  supportForm: supportFormSchema,
  // Funding for one company's project, in `currency`
  amountMin: z.number().nullable(),
  amountMax: z.number().nullable(),
  currency: z.enum(["PLN", "EUR"]),
  // Total allocation of the call for all projects, always in PLN; null when the source does not say
  budgetPln: z.number().nullable().optional(),
  deadline: z.string(),
  importedAt: z.string().nullable().optional(),
  regions: z.array(z.string()).nullable(),
  pkd: z.array(z.string()).nullable(),
  url: z.string(),
  eligibility: eligibilitySchema,
  // 0-100 fit to the company profile; null when the user has no profile and the list is not personalised
  score: z.number().nullable().optional(),
  reasons: z.array(matchReasonSchema).optional(),
  // Only the fields AI extracted; a field missing here came from the source itself
  aiFields: z.partialRecord(aiFieldSchema, aiKindSchema).optional(),
});

// One page of GET /calls: the list is matched and sorted as a whole in the backend, then cut into pages
export const callPageSchema = z.object({
  data: z.array(callSchema),
  page: z.number(),
  perPage: z.number(),
  total: z.number(),
  lastPage: z.number(),
});

export const callStatusSchema = z.enum(["announced", "open", "closed", "unknown"]);

// How applications are chosen; "non_competitive": the applicant is named in advance
export const selectionModeSchema = z.enum(["competitive", "non_competitive", "rolling"]);

// A place the call is limited to, with the TERYT codes it covers (empty when the name did not resolve)
export const callAreaSchema = z.object({
  name: z.string(),
  kind: z.string(),
  units: z.array(z.string()),
});

export const callDocumentSchema = z.object({
  role: z.enum(["regulation", "criteria"]),
  title: z.string().nullable(),
  url: z.string(),
});

export const callDetailSchema = callSchema.extend({
  program: z.string().nullable(),
  measure: z.string().nullable(),
  description: z.string().nullable(),
  // Text of the call's page on the institution's site, fetched by the data pipeline
  pageText: z.string().nullable().optional(),
  pageUrl: z.string().nullable().optional(),
  status: callStatusSchema,
  opensAt: z.string().nullable(),
  closesAt: z.string().nullable(),
  approximateDeadline: z.boolean(),
  themes: z.array(z.string()),
  // 'inferred': the pipeline's model guessed the PKD from who may apply, the call does not list them
  pkdConfidence: z.string().nullable().optional(),
  // Lines of business the call is for, guessed from its description (codes of activityProfileLabels)
  activityProfiles: z.array(z.string()).optional(),
  groups: z.array(z.string()),
  sources: z.array(z.string()),
  forSme: z.boolean().nullable(),
  // Number of the call, e.g. FENG.01.01-IP.01-001/26
  callCode: z.string().nullable().optional(),
  selectionMode: z.string().nullable().optional(),
  // Who may apply: codes of beneficiaryLabels
  beneficiaries: z.array(z.string()).optional(),
  // What the money may be spent on: codes of costTypeLabels
  costTypes: z.array(z.string()).optional(),
  areas: z.array(callAreaSchema).optional(),
  // The regulamin and the criteria the pipeline read
  documents: z.array(callDocumentSchema).optional(),
  // Every rule of the matching model; empty when the user has no company profile
  rules: z.array(matchReasonSchema.extend({ fit: z.number().nullable() })),
});

export type Call = z.infer<typeof callSchema>;
export type CallPage = z.infer<typeof callPageSchema>;
export type CallDetail = z.infer<typeof callDetailSchema>;
export type CallStatus = z.infer<typeof callStatusSchema>;
export type MatchReason = z.infer<typeof matchReasonSchema>;
export type SupportForm = z.infer<typeof supportFormSchema>;
export type Eligibility = z.infer<typeof eligibilitySchema>;
export type AiField = z.infer<typeof aiFieldSchema>;
export type AiKind = z.infer<typeof aiKindSchema>;
export type SelectionMode = z.infer<typeof selectionModeSchema>;
export type CallArea = z.infer<typeof callAreaSchema>;
export type CallDocument = z.infer<typeof callDocumentSchema>;

export type CallFilters = {
  q: string;
  region: string;
  pkd: string;
  supportForm: SupportForm | "";
  eligibility: Eligibility | "";
};