import type { SupportForm, Eligibility } from "@/lib/schemas/call";
import type { LegalForm, SizeCategory } from "@/lib/schemas/company";
import type { Theme, TriState } from "@/lib/schemas/preferences";

export const supportFormLabels: Record<SupportForm, string> = {
  GRANT: "Dotacja",
  LUMP_SUM: "Dotacja ryczałtowa",
  CASCADE_GRANT: "Grant kaskadowy",
  LOAN: "Pożyczka",
  VOUCHER: "Bon",
  OTHER: "Inne",
};

export const eligibilityLabels: Record<Eligibility, string> = {
  ELIGIBLE: "Kwalifikujesz się",
  MAYBE: "Możliwe – brakuje danych",
  NOT_ELIGIBLE: "Nie kwalifikujesz się",
};

export const voivodeships = [
  "dolnośląskie", "kujawsko-pomorskie", "lubelskie", "lubuskie",
  "łódzkie", "małopolskie", "mazowieckie", "opolskie",
  "podkarpackie", "podlaskie", "pomorskie", "śląskie",
  "świętokrzyskie", "warmińsko-mazurskie", "wielkopolskie", "zachodniopomorskie",
];

export const legalFormLabels: Record<LegalForm, string> = {
  JDG: "Jednoosobowa działalność",
  SC: "Spółka cywilna",
  SP_JAWNA: "Spółka jawna",
  SP_KOMANDYTOWA: "Spółka komandytowa",
  SP_ZOO: "Sp. z o.o.",
  SA: "Spółka akcyjna",
  OTHER: "Inna",
};

export const sizeLabels: Record<SizeCategory, string> = {
  MICRO: "Mikroprzedsiębiorstwo",
  SMALL: "Małe przedsiębiorstwo",
  MEDIUM: "Średnie przedsiębiorstwo",
  LARGE: "Duże przedsiębiorstwo (nie MŚP)",
};

export const triStateLabels: Record<TriState, string> = {
  YES: "Tak",
  NO: "Nie",
  UNKNOWN: "Nie wiem",
};

export const themeLabels: Record<Theme, string> = {
  DIGITALISATION: "Cyfryzacja",
  R_AND_D: "Badania i rozwój (B+R)",
  ENERGY_EFFICIENCY: "Efektywność energetyczna",
  RENEWABLES: "Odnawialne źródła energii",
  EXPORT: "Eksport i ekspansja zagraniczna",
  TRAINING: "Szkolenia pracowników",
  INVESTMENT: "Inwestycje (maszyny, budynki)",
  STARTUP: "Start działalności",
  OTHER: "Inne",
};