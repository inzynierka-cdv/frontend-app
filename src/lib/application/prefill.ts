import type { CompanyProfile } from "@/api/clients/companies";
import { estimateSize } from "@/lib/companySize";
import { legalFormLabels, sizeLabels } from "@/lib/labels";
import { sizeCategorySchema, type SizeCategory } from "@/lib/schemas/company";
import type { ApplicationDefinition, ApplicationDraft, PrefillSource } from "@/lib/schemas/application";
import type { Preferences } from "@/lib/schemas/preferences";

export type PrefillContext = {
  company: CompanyProfile | null;
  preferences: Preferences | null;
  email: string | null;
};

const nonEmpty = (value: string | number | null | undefined): string | null => {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return text ? text : null;
};

function companyValue(source: PrefillSource, company: CompanyProfile): string | null {
  switch (source) {
    case "company.name":
      return nonEmpty(company.name);
    case "company.nip":
      return nonEmpty(company.nip);
    case "company.regon":
      return nonEmpty(company.regon);
    case "company.krs":
      return nonEmpty(company.krs);
    case "company.legalForm":
      return legalFormLabels[company.legalForm] ?? null;
    case "company.address":
      return company.street && company.city ? `${company.street}, ${company.postalCode} ${company.city}` : null;
    case "company.voivodeship":
      return nonEmpty(company.voivodeship);
    case "company.pkdMain":
      return nonEmpty(company.pkdMain);
    case "company.startedOn":
      return nonEmpty(company.startedOn);
    case "company.size":
      return sizeLabels[companySize(company)];
    default:
      return null;
  }
}

function preferencesValue(source: PrefillSource, preferences: Preferences): string | null {
  switch (source) {
    case "preferences.projectDescription":
      return nonEmpty(preferences.projectDescription);
    case "preferences.projectVoivodeship":
      return nonEmpty(preferences.projectVoivodeship);
    case "preferences.plannedStartDate":
      return nonEmpty(preferences.plannedStartDate);
    case "preferences.amountMaxPln":
      return nonEmpty(preferences.amountMaxPln);
    case "preferences.ownContributionPercent":
      return nonEmpty(preferences.ownContributionPercent);
    case "preferences.vatRecoverable":
      return preferences.vatRecoverable === "UNKNOWN" ? null : preferences.vatRecoverable;
    default:
      return null;
  }
}

export function prefillValue(source: PrefillSource, ctx: PrefillContext): string | null {
  if (source === "account.email") return nonEmpty(ctx.email);
  if (source.startsWith("company.")) return ctx.company ? companyValue(source, ctx.company) : null;
  return ctx.preferences ? preferencesValue(source, ctx.preferences) : null;
}

export function applyPrefill(
  def: ApplicationDefinition,
  draft: ApplicationDraft,
  ctx: PrefillContext,
): ApplicationDraft {
  let answers = draft.answers;
  let prefilled = draft.prefilled;

  for (const field of def.sections.flatMap((s) => s.fields)) {
    if (!field.prefill || prefilled[field.id] || (answers[field.id] ?? "") !== "") continue;
    const value = prefillValue(field.prefill, ctx);
    if (value === null) continue;
    answers = { ...answers, [field.id]: value };
    prefilled = { ...prefilled, [field.id]: { source: field.prefill, value } };
  }

  return answers === draft.answers ? draft : { ...draft, answers, prefilled };
}

export function prefillState(draft: ApplicationDraft, fieldId: string): "source" | "changed" | null {
  const entry = draft.prefilled[fieldId];
  if (!entry) return null;
  return draft.answers[fieldId] === entry.value ? "source" : "changed";
}

export function restorePrefill(draft: ApplicationDraft, fieldId: string): ApplicationDraft {
  const entry = draft.prefilled[fieldId];
  if (!entry) return draft;
  return { ...draft, answers: { ...draft.answers, [fieldId]: entry.value } };
}

const origin = (source: PrefillSource) =>
  source.startsWith("company.") ? "profilu firmy" : source.startsWith("preferences.") ? "preferencji" : "konta";

export function sourceLabel(source: PrefillSource): string {
  return `Z ${origin(source)}`;
}

export function restoreLabel(source: PrefillSource): string {
  return `Przywróć z ${origin(source)}`;
}

export function companySize(company: CompanyProfile): SizeCategory {
  const known = sizeCategorySchema.safeParse(company.sizeCategory);
  return known.success ? known.data : estimateSize(company.employees, company.turnoverEur, company.balanceSheetEur);
}
