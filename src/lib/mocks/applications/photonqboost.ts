import type { ApplicationDefinition, ApplicationField } from "@/lib/schemas/application";
import { applicantSection } from "./common";
import { applicantGuide, submitGuides, summaryGuide } from "./guides";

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
  summary: summaryGuide("sploro", { incentiveEffect: false }, {
    reviewers: ["Oceniają dwaj ewaluatorzy w skali 0–5: co najmniej 3 punkty na każde kryterium i 10 łącznie."],
    tips: [
      "Odpowiedź poza widełkami słów.",
      "Czas realizacji dłuższy niż 6 miesięcy.",
      "Firma założona po 19.07.2026.",
    ],
  }),
  submit: submitGuides.sploro,
  sections: [
    applicantSection(
      applicantGuide({
        prepare: ["Dane dwóch osób: kontaktu głównego i osoby prawnie odpowiedzialnej za firmę.", "Opis firmy na 50–250 słów."],
        tips: [
          "Firma musi być założona najpóźniej 19.07.2026.",
          "Jedno MŚP może dostać z PhotonQBoost łącznie najwyżej 50 000 EUR – dlatego formularz pyta o wcześniejsze granty.",
        ],
      }),
      [
      { id: "smeDescription", type: "textarea", label: "Opis MŚP", required: true, limit: words(50, 250) },
      { id: "previousGrants", type: "yesno", label: "Czy firma dostała wcześniej grant PhotonQBoost?", required: true },
    ]),
    {
      id: "zakres",
      title: "Zakres rozwiązania",
      intro: "Opisujesz rozwiązanie, wybrane priorytety naboru i poziom gotowości technologii (TRL). Z tej części wynika, czy projekt pasuje do naboru i czy da się go zrobić w 6 miesięcy.",
      prepare: [
        "Opis rozwiązania do 250 słów.",
        "Obecny i docelowy TRL (4–8) oraz uzasadnienie przejścia na 50–150 słów.",
        "Informację, czy rozwiązanie obejmuje sprzęt.",
      ],
      reviewers: [
        "Dopasowanie do tematyki i wiarygodność przejścia TRL wchodzą do oceny Excellence.",
      ],
      tips: [
        "Limity są w słowach, nie w znakach – licznik w Grantoo liczy słowa.",
        "Projekt dłuższy niż 6 miesięcy jest niekwalifikowalny.",
        "Grant Solutions to do 40 000 EUR, wypłacany w transzach: 5000 EUR na start, do 20 000 EUR po 3. miesiącu, reszta po 6.",
      ],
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
      intro: "Trzy pytania o jakość techniczną, cele i dopasowanie do naboru, każde na 50–250 słów. Ta część to 30% oceny.",
      prepare: [
        "Porównanie rozwiązania z obecnym stanem wiedzy i tym, co już jest na rynku.",
      ],
      reviewers: [
        "Skala 0–5, co najmniej 3 punkty. Oceniają dwaj ewaluatorzy, a ich oceny są normalizowane (wyrównywane między oceniającymi).",
      ],
      fields: [
        question("technicalQuality", "Jakość techniczna i innowacyjność wobec stanu wiedzy", "excellence"),
        question("objectives", "Cele i potrzeby, na które odpowiada rozwiązanie", "excellence"),
        question("topicFit", "Dopasowanie do tematyki naboru", "excellence"),
      ],
    },
    {
      id: "impact",
      title: "Impact",
      intro: "Pięć pytań o wpływ rozwiązania: na branżę fotoniki i technologii kwantowych, ekonomiczny, środowiskowy, społeczny oraz na produktywność i odporność firmy. To 30% oceny.",
      prepare: [
        "Dane liczbowe o spodziewanych efektach, które możesz podać w odpowiedziach.",
      ],
      reviewers: [
        "Liczy się też przenoszalność – czy rozwiązanie da się zastosować u innych firm i w innych branżach.",
      ],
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
      intro: "Plan pracy, KPI (mierzalne wskaźniki postępu), wykorzystanie grantu i zespół. To największa część oceny – 40%.",
      prepare: [
        "Plan pracy na 1–6 miesięcy (50–500 słów).",
        "KPI i kamienie milowe.",
        "Na co wydasz grant – bez szczegółowego budżetu.",
      ],
      reviewers: [
        "Realność czasu, wykorzystanie grantu i zespół. Na każde kryterium potrzeba co najmniej 3 punktów, a łącznie co najmniej 10.",
      ],
      tips: [
        "Transze są wypłacane po 3. i 6. miesiącu, więc rozpisz plan i KPI tak, żeby w tych punktach było widać postęp.",
      ],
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
