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
  })
  .refine(
    (p) =>
      p.amountMinPln === undefined ||
      p.amountMaxPln === undefined ||
      p.amountMaxPln >= p.amountMinPln,
    { message: "Kwota maksymalna jest mniejsza od minimalnej", path: ["amountMaxPln"] },
  );

export type Preferences = z.infer<typeof preferencesSchema>;
export type TriState = z.infer<typeof triStateSchema>;
export type Theme = z.infer<typeof themeSchema>;