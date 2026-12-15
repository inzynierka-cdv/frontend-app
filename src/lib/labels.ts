import type { CallDocument, Eligibility, SelectionMode, SupportForm } from "@/lib/schemas/call";
import type { ActivityProfile, LegalForm, SizeCategory } from "@/lib/schemas/company";
import type { CostType, Partners, RdScope, Specialisation, Theme, TriState } from "@/lib/schemas/preferences";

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

// Same codes and names as the loader's silver.cost_type and the backend's COST_TYPES (labels.test.ts pins them)
export const costTypeLabels: Record<CostType, string> = {
  EQUIPMENT: "Maszyny, urządzenia i sprzęt",
  CONSTRUCTION: "Roboty budowlane: budowa, przebudowa, modernizacja",
  REAL_ESTATE: "Zakup nieruchomości i gruntów",
  INTANGIBLE: "Wartości niematerialne i prawne: licencje, patenty, know-how",
  SOFTWARE: "Oprogramowanie i usługi IT",
  STAFF: "Wynagrodzenia personelu projektu",
  RD_SERVICES: "Usługi badawcze i podwykonawstwo prac B+R",
  ADVISORY: "Usługi doradcze i eksperckie",
  TRAINING: "Szkolenia",
  PROMOTION: "Promocja, targi i działania na rynkach zagranicznych",
  ENERGY_INSTALLATIONS: "Instalacje OZE i poprawa efektywności energetycznej",
  WORKING_CAPITAL: "Kapitał obrotowy i koszty bieżące",
};

// The national smart specialisations (KIS), as the backend's SPECIALISATIONS
export const specialisationLabels: Record<Specialisation, string> = {
  KIS1: "Zdrowe społeczeństwo",
  KIS2: "Nowoczesne rolnictwo, leśnictwo i żywność",
  KIS3: "Zrównoważone (bio)produkty, (bio)procesy i środowisko",
  KIS4: "Zrównoważona energia",
  KIS5: "Inteligentne budownictwo zeroemisyjne",
  KIS6: "Transport przyjazny środowisku",
  KIS7: "Gospodarka o obiegu zamkniętym",
  KIS8: "Zaawansowane materiały i nanotechnologia",
  KIS9: "Elektronika i fotonika",
  KIS10: "Technologie informacyjne, komunikacyjne oraz geoinformacyjne",
  KIS11: "Automatyzacja i robotyka",
  KIS12: "Przemysły kreatywne",
  KIS13: "Technologie morskie",
};

export const rdScopeLabels: Record<Exclude<RdScope, "">, string> = {
  NONE: "Bez prac B+R",
  RD_WORKS: "Prowadzimy prace badawczo-rozwojowe",
  RD_IMPLEMENTATION: "Wdrażamy wyniki prac B+R",
};

export const partnersLabels: Record<Exclude<Partners, "">, string> = {
  NO: "Sami, bez partnerów",
  DOMESTIC: "Z partnerami z Polski",
  INTERNATIONAL: "Z partnerami z zagranicy",
};

// Who may apply: the loader's silver.beneficiary_type, as the backend's BENEFICIARY_TYPES
export const beneficiaryLabels: Record<string, string> = {
  enterprise: "przedsiębiorstwa",
  any_entity: "każdy podmiot",
  public_service_company: "przedsiębiorstwa realizujące cele publiczne",
  financial_institution: "instytucje finansowe",
  business_support: "instytucje otoczenia biznesu",
  partnership: "partnerstwa, konsorcja i klastry",
  labour_market: "instytucje rynku pracy",
  health_care: "podmioty lecznicze",
  education: "szkoły i ośrodki kształcenia",
  culture_sport: "kultura i sport",
  social_economy: "ekonomia społeczna",
  farmer: "rolnicy",
  fisher: "rybacy",
  other: "inne podmioty",
  research_body: "uczelnie i organizacje badawcze",
  local_authority: "samorządy",
  public_body: "administracja publiczna",
  ngo: "organizacje pozarządowe",
  social_partner: "izby gospodarcze i związki zawodowe",
  church: "kościoły i związki wyznaniowe",
  individual: "osoby fizyczne",
  housing: "wspólnoty i spółdzielnie mieszkaniowe",
};

export const selectionModeLabels: Record<SelectionMode, string> = {
  competitive: "konkurencyjny",
  non_competitive: "niekonkurencyjny – wnioskodawca wskazany z góry",
  rolling: "ciągły",
};

// Kinds of places a call is limited to (the loader's silver.call_area)
export const areaKindLabels: Record<string, string> = {
  subregion: "podregion",
  county: "powiat",
  municipality: "gmina",
  fst: "obszar Funduszu na rzecz Sprawiedliwej Transformacji",
  lag: "obszar LGD",
  osi: "obszar strategicznej interwencji",
  zit: "Zintegrowane Inwestycje Terytorialne",
  rural: "obszary wiejskie",
  eastern_poland: "Polska Wschodnia",
  other: "inny obszar",
};

export const documentRoleLabels: Record<CallDocument["role"], string> = {
  regulation: "Regulamin",
  criteria: "Kryteria wyboru projektów",
};
