import type { ApplicationDefinition } from "@/lib/schemas/application";
import { applicantSection } from "./common";
import { applicantGuide, submitGuides, summaryGuide } from "./guides";

const scoring = "Short proposal: GO/NO GO. Full proposal: 0–5 pkt, minimum 4 i łącznie 13 z 15";

export const eicAcceleratorDefinition: ApplicationDefinition = {
  id: "eic-accelerator",
  callNumber: null,
  title: "EIC Accelerator",
  institution: "EISMEA (Komisja Europejska)",
  match: { callNumbers: [], titleIncludes: ["eic accelerator"] },
  submission: { system: "Funding & Tenders Portal", url: "https://ec.europa.eu/info/funding-tenders/opportunities/portal" },
  eligibility: { smeOnly: true, voivodeships: null, incentiveEffect: false, deMinimis: false },
  sources: [
    {
      label: "EIC Accelerator – Guide for applicants v6.0",
      url: "https://eic.ec.europa.eu/document/download/9d96fbf3-4d85-4ad0-9483-c77ce348111d_en?filename=EIC%20Accelerator%20guide%20for%20applicants_WP26.pdf",
    },
    { label: "Strona EIC Accelerator", url: "https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en" },
  ],
  summary: summaryGuide("Funding & Tenders Portal", { incentiveEffect: false }, {
    reviewers: ["Short proposal dostaje ocenę GO albo NO GO. Po pozytywnej ocenie składasz full proposal, a potem jest rozmowa z jury."],
    tips: ["Przekroczony limit – formularz 12 stron, pitch deck 10 slajdów, wideo 3 minuty."],
  }),
  submit: submitGuides.fundingTenders,
  sections: [
    applicantSection(applicantGuide()),
    {
      id: "innowacja",
      title: "Innowacja i finansowanie",
      intro: "Dane do short proposal – pierwszego, krótkiego etapu EIC Accelerator, który można złożyć w dowolnym momencie. Komisja Europejska sprawdza na nim, czy technologia jest przełomowa i czy firma potrzebuje wsparcia UE.",
      prepare: [
        "Poziom gotowości technologii (TRL) – wymagane jest ukończone TRL 5.",
        "Informacje o ochronie własności intelektualnej (IP): patenty, zgłoszenia, licencje.",
        "Dane o rynku i udziale, jaki chcesz zdobyć.",
        "Informacje o rozmowach z inwestorami – oceniający patrzą na trakcję, czyli zainteresowanie inwestorów.",
      ],
      reviewers: [
        "Short proposal dostaje ocenę GO albo NO GO w trzech kryteriach: Excellence, Impact oraz ryzyko, realizacja i potrzeba wsparcia UE.",
      ],
      tips: [
        "Grant musi być niższy niż 2,5 mln EUR; inwestycja EIC w udziały (equity) to 1–10 mln EUR.",
        "Po pozytywnym short proposal składasz full proposal: ocena 0–5, co najmniej 4 na każde kryterium i 13 z 15 łącznie. Potem rozmowa z jury: 10 minut prezentacji i 35 minut pytań.",
      ],
      fields: [
        { id: "title", type: "text", label: "Nazwa projektu", required: true },
        {
          id: "shortDescription",
          type: "textarea",
          label: "Krótki opis innowacji",
          required: true,
          prefill: "preferences.projectDescription",
          criterion: "excellence",
          help: "Na czym polega przełom i co go chroni (IP)",
        },
        {
          id: "currentTrl",
          type: "select",
          label: "Obecny poziom gotowości technologii (TRL)",
          required: true,
          criterion: "excellence",
          help: "Wymagane co najmniej ukończone TRL 5",
          options: ["4", "5", "6", "7", "8"].map((v) => ({ value: v, label: `TRL ${v}` })),
        },
        { id: "market", type: "textarea", label: "Rynek i oczekiwany udział", required: true, criterion: "impact" },
        {
          id: "fundingType",
          type: "select",
          label: "Rodzaj finansowania",
          required: true,
          criterion: "ryzyko",
          help: "Grant only można dostać tylko raz w latach 2021–2027; small mid-caps tylko investment only",
          options: [
            { value: "blended", label: "Blended finance (grant + inwestycja)" },
            { value: "grant", label: "Grant only" },
            { value: "investment", label: "Investment only" },
          ],
        },
        { id: "amountRequested", type: "number", label: "Wnioskowana kwota grantu", required: true, unit: "EUR", help: "Grant poniżej 2,5 mln EUR" },
      ],
    },
    {
      id: "dokumenty",
      title: "Dokumenty short proposal",
      intro: "Short proposal to trzy pliki: formularz, pitch deck i wideo. Przygotowujesz je poza Grantoo i wgrywasz w portalu.",
      prepare: [
        "Formularz short proposal – maksymalnie 12 stron.",
        "Pitch deck – maksymalnie 10 slajdów.",
        "Wideo – do 3 minut, występuje do 3 osób z zespołu.",
      ],
      reviewers: [
        "Ocena GO/NO GO dotyczy całego short proposal – formularza, pitch decku i wideo razem.",
      ],
      tips: [
        "W EIC liczą się strony, slajdy i minuty, nie znaki.",
        "W full proposal dojdą: nowy pitch deck, dane finansowe i cap table (tabela udziałowców), tabela budżetu ryczałtowego, plan wdrożenia z kamieniami milowymi, analiza FTO (czy nie naruszasz cudzych praw IP), listy intencyjne i CV kluczowych osób.",
        "Limit stron full proposal: 50 w szablonie 2024; komunikaty z 2026 mówią o 20 stronach – sprawdź w aktualnym szablonie.",
      ],
      fields: [
        { id: "shortProposal", type: "document", label: "Formularz short proposal", required: false, attachment: "short-proposal", pages: 12 },
        { id: "pitchDeck", type: "document", label: "Pitch deck", required: false, attachment: "pitch-deck", help: "Maksymalnie 10 slajdów" },
        { id: "video", type: "document", label: "Wideo", required: false, attachment: "video", help: "Do 3 minut, występuje do 3 osób z zespołu" },
      ],
    },
  ],
  criteria: [
    {
      id: "excellence",
      name: "Excellence",
      scoring,
      description: "Przełomowość technologii (deep tech), ukończone TRL 5 i ochrona własności intelektualnej.",
    },
    {
      id: "impact",
      name: "Impact",
      scoring,
      description: "Wielkość rynku i realny udział, w pełnym wniosku także model biznesowy, realność prognoz i szerszy wpływ.",
    },
    {
      id: "ryzyko",
      name: "Ryzyko, realizacja i potrzeba wsparcia UE",
      scoring,
      description:
        "Zespół i luki kompetencyjne (w tym równowaga płci), trakcja u inwestorów i to, czy potrzeba finansowania przekracza to, co rynek sfinansuje sam.",
    },
  ],
  attachments: [
    { id: "short-proposal", name: "Formularz short proposal", required: true, pages: 12 },
    { id: "pitch-deck", name: "Pitch deck", required: true, note: "Maksymalnie 10 slajdów" },
    { id: "video", name: "Wideo", required: true, note: "Do 3 minut" },
  ],
};
