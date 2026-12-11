import type { ApplicationDefinition, ApplicationField } from "@/lib/schemas/application";
import { applicantSection } from "./common";

const words = (min: number | undefined, max: number) => ({ unit: "words" as const, ...(min ? { min } : {}), max });
const question = (id: string, label: string, criterion: string): ApplicationField => ({
  id,
  type: "textarea",
  label,
  required: true,
  limit: words(50, 250),
  criterion,
});
const trl = ["4", "5", "6", "7", "8"].map((v) => ({ value: v, label: `TRL ${v}` }));
const scoring = (weight: number) => `0–5 pkt, minimum 3; waga ${weight}%; łącznie minimum 10`;

export const photonqboostDefinition: ApplicationDefinition = {
  id: "photonqboost",
  callNumber: null,
  title: "PhotonQBoost OC2-2026 – Solutions",
  institution: "Konsorcjum PhotonQBoost (Horyzont Europa)",
  match: { callNumbers: [], titleIncludes: ["photonqboost"] },
  submission: { system: "sploro", url: "https://cascadefunding.sploro.eu" },
  eligibility: { smeOnly: true, voivodeships: null, incentiveEffect: false, deMinimis: false, foundedNotAfter: "2026-07-19" },
  criteriaNote: "Oceniają dwaj ewaluatorzy, oceny są normalizowane.",
  sources: [
    { label: "Guidelines for Applicants OC2-2026", url: "https://photonqboost.eu/wp-content/uploads/2026/12/OC2-2026_Guidelines-for-Applicants.pdf" },
    { label: "Strona naboru", url: "https://photonqboost.eu/oc2-2026/" },
  ],
  sections: [
    applicantSection([
      { id: "smeDescription", type: "textarea", label: "Opis MŚP", required: true, limit: words(50, 250) },
      { id: "previousGrants", type: "yesno", label: "Czy firma dostała wcześniej grant PhotonQBoost?", required: true },
    ]),
    {
      id: "zakres",
      title: "Zakres rozwiązania",
      fields: [
        { id: "title", type: "text", label: "Tytuł", required: true },
        { id: "shortDescription", type: "textarea", label: "Opis rozwiązania", required: true, limit: words(undefined, 250), prefill: "preferences.projectDescription" },
        { id: "priorityJustification", type: "textarea", label: "Uzasadnienie wybranych priorytetów", required: true, limit: words(50, 250), criterion: "excellence" },
        { id: "hardware", type: "yesno", label: "Czy rozwiązanie obejmuje sprzęt?", required: true },
        { id: "currentTrl", type: "select", label: "Obecny TRL", required: true, options: trl },
        { id: "targetTrl", type: "select", label: "Docelowy TRL", required: true, options: trl, criterion: "excellence" },
        { id: "trlJustification", type: "textarea", label: "Uzasadnienie przejścia TRL", required: true, limit: words(50, 150), criterion: "excellence" },
        { id: "durationMonths", type: "number", label: "Czas realizacji", required: true, unit: "mies.", help: "1–6 miesięcy; dłuższy projekt jest niekwalifikowalny" },
      ],
    },
    {
      id: "excellence",
      title: "Excellence",
      fields: [
        question("technicalQuality", "Jakość techniczna i innowacyjność wobec stanu wiedzy", "excellence"),
        question("objectives", "Cele i potrzeby, na które odpowiada rozwiązanie", "excellence"),
        question("topicFit", "Dopasowanie do tematyki naboru", "excellence"),
      ],
    },
    {
      id: "impact",
      title: "Impact",
      fields: [
        question("industryImpact", "Wpływ na branżę fotoniki i technologii kwantowych, przenoszalność", "impact"),
        question("economicImpact", "Wpływ ekonomiczny", "impact"),
        question("environmentalImpact", "Wpływ środowiskowy", "impact"),
        question("socialImpact", "Wpływ społeczny", "impact"),
        question("resilience", "Produktywność i odporność MŚP", "impact"),
      ],
    },
    {
      id: "implementation",
      title: "Implementation",
      fields: [
        { id: "workPlan", type: "textarea", label: "Plan pracy", required: true, limit: words(50, 500), criterion: "implementation" },
        question("kpis", "KPI i kamienie milowe", "implementation"),
        { ...question("grantUse", "Wykorzystanie grantu", "implementation"), help: "Bez szczegółowego budżetu" },
        { id: "team", type: "textarea", label: "Zespół", required: true, criterion: "implementation" },
      ],
    },
  ],
  criteria: [
    {
      id: "impact",
      name: "Impact",
      scoring: scoring(30),
      description: "Wpływ na branżę fotoniki i kwantów oraz przenoszalność, wpływ ekonomiczny, środowiskowy i społeczny, produktywność i odporność MŚP.",
    },
    {
      id: "excellence",
      name: "Excellence",
      scoring: scoring(30),
      description: "Jakość techniczna i innowacyjność wobec stanu wiedzy, sensowność celów i potrzeby, dopasowanie do tematyki, wiarygodność przejścia TRL.",
    },
    {
      id: "implementation",
      name: "Implementation",
      scoring: scoring(40),
      description: "Plan pracy, realność czasu, wykorzystanie grantu, KPI i kamienie milowe, zespół.",
    },
  ],
  attachments: [],
};
