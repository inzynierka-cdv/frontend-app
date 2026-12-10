import type { SupportForm, Eligibility } from "@/lib/schemas/call";
import type { ActivityProfile, LegalForm, SizeCategory } from "@/lib/schemas/company";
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

// Same codes as the backend's ACTIVITY_PROFILES and the loader's silver.activity_profile
export const activityProfileLabels: Record<ActivityProfile, string> = {
  AGRICULTURE: "Rolnictwo – uprawy",
  LIVESTOCK: "Hodowla zwierząt",
  AQUACULTURE: "Akwakultura (chów i hodowla ryb, organizmów wodnych)",
  FISHING: "Rybołówstwo i rybactwo",
  FORESTRY: "Leśnictwo i przemysł drzewny",
  FOOD_PROCESSING: "Przetwórstwo spożywcze",
  MANUFACTURING: "Produkcja przemysłowa i wydobycie",
  CONSTRUCTION: "Budownictwo",
  ENERGY: "Energetyka i OZE",
  ENVIRONMENT: "Gospodarka odpadami, wodno-ściekowa, ochrona środowiska",
  TRADE: "Handel",
  TRANSPORT: "Transport i logistyka",
  TOURISM: "Turystyka, hotelarstwo i gastronomia",
  IT: "IT, oprogramowanie i telekomunikacja",
  CREATIVE: "Kultura, media i przemysły kreatywne",
  PROFESSIONAL: "Usługi profesjonalne i biznesowe",
  RESEARCH: "Badania naukowe i prace rozwojowe",
  FINANCE: "Finanse i ubezpieczenia",
  REAL_ESTATE: "Nieruchomości",
  HEALTH: "Ochrona zdrowia",
  SOCIAL_CARE: "Pomoc społeczna i opieka",
  EDUCATION: "Edukacja i szkolenia",
  SPORT: "Sport i rekreacja",
  PERSONAL_SERVICES: "Usługi dla ludności",
};
