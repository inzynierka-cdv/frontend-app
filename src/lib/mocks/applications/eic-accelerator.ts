import type { ApplicationDefinition } from "@/lib/schemas/application";
import { applicantSection } from "./common";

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
  sections: [
    applicantSection(),
    {
      id: "innowacja",
      title: "Innowacja i finansowanie",
      description: "Dane do short proposal. Short proposal można złożyć w dowolnym momencie.",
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
      description: "Przygotowujesz je poza Grantoo i wgrywasz w portalu.",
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
