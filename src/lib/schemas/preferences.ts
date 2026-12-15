import { z } from "zod";
import { supportFormSchema } from "@/lib/schemas/call";

export const triStateSchema = z.enum(["YES", "NO", "UNKNOWN"]);

export const themeSchema = z.enum([
  "DIGITALISATION",
  "R_AND_D",
  "ENERGY_EFFICIENCY",
  "RENEWABLES",
  "EXPORT",
  "TRAINING",
  "INVESTMENT",
  "STARTUP",
  "OTHER",
]);

// The same 12 codes as the loader's silver.cost_type and the backend's COST_TYPES
export const costTypeSchema = z.enum([
  "EQUIPMENT",
  "CONSTRUCTION",
  "REAL_ESTATE",
  "INTANGIBLE",
  "SOFTWARE",
  "STAFF",
  "RD_SERVICES",
  "ADVISORY",
  "TRAINING",
  "PROMOTION",
  "ENERGY_INSTALLATIONS",
  "WORKING_CAPITAL",
]);

// The national smart specialisations (KIS) valid from 13.02.2023, as the backend's SPECIALISATIONS
export const specialisationSchema = z.enum([
  "KIS1", "KIS2", "KIS3", "KIS4", "KIS5", "KIS6", "KIS7", "KIS8", "KIS9", "KIS10", "KIS11", "KIS12", "KIS13",
]);

// "" means the user did not answer
export const rdScopeSchema = z.enum(["", "NONE", "RD_WORKS", "RD_IMPLEMENTATION"]);
export const partnersSchema = z.enum(["", "NO", "DOMESTIC", "INTERNATIONAL"]);

const optionalAmount = z.number({ error: "Podaj liczbę" }).min(0, "Nie może być ujemne").optional();

export const preferencesSchema = z
  .object({
    projectDescription: z.string().max(2000, "Maks. 2000 znaków"),
    themes: z.array(themeSchema).min(1, "Wybierz co najmniej jeden obszar"),
    projectVoivodeship: z.string().min(1, "Wybierz województwo"),
    amountMinPln: optionalAmount,
    amountMaxPln: optionalAmount,
    supportForms: z.array(supportFormSchema),
    alreadyStarted: triStateSchema,
    plannedStartDate: z.string(),
    ownContributionPercent: z
      .number({ error: "Podaj liczbę" })
      .min(0, "Min. 0%")
      .max(100, "Maks. 100%")
      .optional(),
    vatRecoverable: triStateSchema,
    otherPublicAidSameCosts: triStateSchema,

    deMinimisLast3YearsEur: optionalAmount,
    inDifficulty: triStateSchema,
    recoveryOrderPending: triStateSchema,
    taxOrZusArrears: triStateSchema,
    sanctionsLinks: triStateSchema,

    // The municipality where the project takes place: a TERYT code of 7 digits; empty means the company's seat
    projectTeryt: z.string().regex(/^(\d{7})?$/, "Wybierz gminę z listy"),
    // PKD of the project; empty means the company's main PKD
    projectPkd: z.string().regex(/^\s*(\d{2}\.?\d{2}\.?[A-Za-z])?\s*$/, "Kod PKD w postaci 62.01.Z"),
    costTypes: z.array(costTypeSchema),
    projectTotalCostPln: optionalAmount,
    rdScope: rdScopeSchema,
    trl: z
      .number({ error: "Podaj liczbę" })
      .int("Poziom TRL to liczba całkowita")
      .min(1, "TRL od 1 do 9")
      .max(9, "TRL od 1 do 9")
      .optional(),
    partners: partnersSchema,
    researchPartner: triStateSchema,
    specialisations: z.array(specialisationSchema),
    risFit: triStateSchema,
    farmer: triStateSchema,
  })
  .refine(
    (p) =>
      p.amountMinPln === undefined ||
      p.amountMaxPln === undefined ||
      p.amountMaxPln >= p.amountMinPln,
    { message: "Kwota maksymalna jest mniejsza od minimalnej", path: ["amountMaxPln"] },
  );

export type Preferences = z.infer<typeof preferencesSchema>;

// The project details added with the regulamin facts, unanswered; also what a backend from before them stands for
export const projectDetailDefaults = {
  projectTeryt: "",
  projectPkd: "",
  costTypes: [],
  projectTotalCostPln: undefined,
  rdScope: "",
  trl: undefined,
  partners: "",
  researchPartner: "UNKNOWN",
  specialisations: [],
  risFit: "UNKNOWN",
  farmer: "UNKNOWN",
} satisfies Partial<Preferences>;
export type TriState = z.infer<typeof triStateSchema>;
export type Theme = z.infer<typeof themeSchema>;
export type CostType = z.infer<typeof costTypeSchema>;
export type Specialisation = z.infer<typeof specialisationSchema>;
export type RdScope = z.infer<typeof rdScopeSchema>;
export type Partners = z.infer<typeof partnersSchema>;