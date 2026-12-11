import type { ApplicationDefinition } from "@/lib/schemas/application";
import { applicantSection, tableHelp } from "./common";

const chars = (max: number) => ({ unit: "chars" as const, max });

export const platformyStartoweDefinition: ApplicationDefinition = {
  id: "platformy-startowe",
  callNumber: "FEPW.01.01-IP.01-001/26",
  title: "Platformy startowe dla nowych pomysłów, Komponent IIa",
  institution: "PARP",
  match: { callNumbers: ["FEPW.01.01-IP.01-001/26"], titleIncludes: [] },
  submission: { system: "LSI PARP", url: "https://lsi.parp.gov.pl" },
  eligibility: {
    smeOnly: true,
    voivodeships: ["lubelskie", "podkarpackie", "podlaskie", "świętokrzyskie", "warmińsko-mazurskie"],
    incentiveEffect: true,
    deMinimis: false,
  },
  criteriaNote: "Kryteriów oceny nie ustalono – zał. 1 do regulaminu wyboru projektów.",
  sources: [
    {
      label: "Regulamin wyboru projektów",
      url: "https://www.parp.gov.pl/storage/grants/documents/772/2026-06-16-Regulamin-Wyboru-Projektow_IIA_VI_NABOR.pdf",
    },
    { label: "Wzór wniosku", url: "https://www.parp.gov.pl/storage/grants/documents/772/2026-06-16-ZAL-2-DO-RWP-WZOR_WNIOSKU.pdf" },
  ],
  sections: [
    applicantSection([
      { id: "vatRecoverable", type: "yesno", label: "Czy możesz odzyskać VAT?", required: true, prefill: "preferences.vatRecoverable" },
    ]),
    {
      id: "informacje-o-projekcie",
      title: "Informacje o projekcie",
      fields: [
        { id: "title", type: "text", label: "Tytuł projektu", required: true },
        { id: "startDate", type: "date", label: "Data rozpoczęcia", required: true, prefill: "preferences.plannedStartDate" },
        { id: "endDate", type: "date", label: "Data zakończenia", required: true },
        { id: "platform", type: "text", label: "Platforma startowa, w której startup był inkubowany", required: true, help: "W LSI wybierasz ją z listy" },
        { id: "shortDescription", type: "textarea", label: "Opis projektu", required: true, limit: chars(4000), prefill: "preferences.projectDescription" },
      ],
    },
    {
      id: "klasyfikacja",
      title: "Klasyfikacja",
      fields: [
        { id: "sharedRis", type: "yesno", label: "Czy projekt wpisuje się w inteligentną specjalizację wspólną dla co najmniej 2 województw?", required: true },
        { id: "risJustification", type: "textarea", label: "Uzasadnienie zgodności z inteligentną specjalizacją", required: true, limit: chars(2000) },
      ],
    },
    {
      id: "innowacja",
      title: "Opis innowacji",
      fields: [
        { id: "productName", type: "text", label: "Nazwa produktu", required: true, limit: chars(200) },
        { id: "innovationDescription", type: "textarea", label: "Opis innowacji", required: true, limit: chars(5000) },
        { id: "competitorOffer", type: "textarea", label: "Oferta konkurencji", required: true, limit: chars(5000) },
        { id: "newFeatures", type: "textarea", label: "Nowe cechy produktu", required: true, limit: chars(5000) },
        { id: "usefulness", type: "textarea", label: "Przydatność dla odbiorców", required: true, limit: chars(5000) },
        { id: "innovationResearch", type: "textarea", label: "Badanie innowacyjności", required: true, limit: chars(5000) },
      ],
    },
    {
      id: "model-biznesowy",
      title: "Wdrożenie modelu biznesowego",
      fields: [
        { id: "businessModel", type: "textarea", label: "Model biznesowy i jego wdrożenie", required: true, limit: chars(5000), help: "W LSI to 5 pól po 5000 znaków" },
      ],
    },
    {
      id: "zasoby",
      title: "Zasoby",
      fields: [
        { id: "teamStructure", type: "textarea", label: "Struktura zespołu", required: true, limit: chars(3000) },
        { id: "positions", type: "textarea", label: "Stanowiska, obowiązki i doświadczenie", required: true, help: tableHelp },
        { id: "materialResources", type: "textarea", label: "Zasoby materialne i wartości niematerialne", required: false, help: tableHelp },
      ],
    },
    {
      id: "wklad-wlasny",
      title: "Wkład własny",
      description: "Dofinansowanie do 85%, maksymalnie 600 000 zł; wkład własny co najmniej 15%.",
      fields: [
        { id: "ownContribution", type: "number", label: "Wkład własny", required: true, unit: "%", prefill: "preferences.ownContributionPercent" },
        { id: "ownContributionJustification", type: "textarea", label: "Uzasadnienie wkładu własnego", required: true, limit: chars(2000) },
        { id: "ownContributionSource", type: "textarea", label: "Źródło wkładu własnego", required: true, limit: chars(1000) },
      ],
    },
  ],
  criteria: [],
  attachments: [{ id: "raport-z-inkubacji", name: "Raport z inkubacji startupu", required: true }],
};
