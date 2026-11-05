import type { SupportForm, Eligibility } from "@/lib/schemas/call";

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