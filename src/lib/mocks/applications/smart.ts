import type { ApplicationDefinition } from "@/lib/schemas/application";
import { applicantSection, tableHelp } from "./common";

const caveat = "Kryteria naboru wdrożeniowego N9 tego samego programu. Dla naboru 003/26 nie ustalono.";

export const smartDefinition: ApplicationDefinition = {
  id: "smart",
  callNumber: "FENG.01.01-IP.02-003/26",
  title: "Ścieżka SMART – projekty B+R przedsiębiorców",
  institution: "PARP",
  match: { callNumbers: ["FENG.01.01-IP.02-003/26"], titleIncludes: ["ścieżka smart"] },
  submission: { system: "LSI PARP", url: "https://lsi.parp.gov.pl" },
  eligibility: { smeOnly: false, voivodeships: null, incentiveEffect: true, deMinimis: false },
  sources: [
    { label: "Regulamin wyboru projektów", url: "https://www.parp.gov.pl/storage/grants/documents/743/RWP.pdf" },
    {
      label: "Instrukcja wypełniania wniosku",
      url: "https://en.parp.gov.pl/storage/grants/documents/743/N8_ZAL_8_INSTRUKCJA_WYPELNIANIA_WNIOSKU-12.02_1202026.pdf",
    },
    {
      label: "Kryteria naboru N9 (wdrożenie)",
      url: "https://serwis-uslugirozwojowe.parp.gov.pl/storage/grants/documents/1432/2026-04-29-KRYTERIA_N9_ZAT.PDF",
    },
  ],
  sections: [
    applicantSection(),
    {
      id: "informacje-o-projekcie",
      title: "Informacje o projekcie",
      description: "Tytuł, krótki opis i okres realizacji. Krótki opis eksperci czytają jako pierwszy.",
      fields: [
        { id: "title", type: "text", label: "Tytuł projektu", required: true, limit: { unit: "chars", max: 1000 } },
        {
          id: "shortDescription",
          type: "textarea",
          label: "Krótki opis projektu",
          required: true,
          limit: { unit: "chars", max: 4000 },
          prefill: "preferences.projectDescription",
          criterion: "innowacyjnosc",
        },
        { id: "startDate", type: "date", label: "Data rozpoczęcia", required: true, prefill: "preferences.plannedStartDate", criterion: "efekt-zachety" },
        { id: "endDate", type: "date", label: "Data zakończenia", required: true },
      ],
    },
    {
      id: "zakres-prac",
      title: "Zakres prac B+R",
      description: "Moduł obowiązkowy: prace badawczo-rozwojowe i ich rezultat.",
      fields: [
        { id: "researchProblem", type: "textarea", label: "Problem badawczy", required: true, limit: { unit: "chars", max: 5000 } },
        { id: "stateOfKnowledge", type: "textarea", label: "Stan wiedzy", required: true, limit: { unit: "chars", max: 2000 } },
        { id: "customerNeeds", type: "textarea", label: "Potrzeby odbiorców", required: true, limit: { unit: "chars", max: 2000 }, criterion: "innowacyjnosc" },
        { id: "researchMethod", type: "textarea", label: "Metoda badawcza", required: true, limit: { unit: "chars", max: 5000 } },
        { id: "productName", type: "text", label: "Nazwa produktu", required: true, limit: { unit: "chars", max: 100 } },
        { id: "innovationFeature", type: "textarea", label: "Cecha innowacji", required: true, limit: { unit: "chars", max: 500 }, criterion: "innowacyjnosc" },
      ],
    },
    {
      id: "rynek",
      title: "Rynek i opłacalność",
      fields: [
        { id: "competitorOffer", type: "textarea", label: "Oferta konkurencji", required: true, limit: { unit: "chars", max: 3000 }, criterion: "innowacyjnosc" },
        { id: "profitability", type: "textarea", label: "Analiza opłacalności", required: true, limit: { unit: "chars", max: 5000 }, criterion: "zapotrzebowanie" },
        { id: "implementationPlan", type: "textarea", label: "Sposób wdrożenia wyników prac B+R", required: true, limit: { unit: "chars", max: 8000 }, criterion: "zapotrzebowanie" },
        { id: "implementationBarriers", type: "textarea", label: "Brak barier do wdrożenia", required: true, limit: { unit: "chars", max: 3000 }, criterion: "potencjal" },
      ],
    },
    {
      id: "zespol-i-zasoby",
      title: "Zespół i zasoby",
      fields: [
        { id: "teamExperience", type: "textarea", label: "Doświadczenie członków zespołu", required: true, limit: { unit: "chars", max: 2000 }, help: tableHelp, criterion: "potencjal" },
        { id: "projectManagement", type: "textarea", label: "Sposób zarządzania projektem", required: true, limit: { unit: "chars", max: 2000 }, criterion: "potencjal" },
        { id: "technicalResources", type: "textarea", label: "Zasoby techniczne i wartości niematerialne", required: true, help: tableHelp, criterion: "potencjal" },
        { id: "subcontractors", type: "textarea", label: "Podwykonawcy", required: false, help: tableHelp },
        { id: "financialModel", type: "document", label: "Model finansowy", required: false, attachment: "model-finansowy", help: "Excel według wzoru z regulaminu" },
      ],
    },
    {
      id: "harmonogram-i-budzet",
      title: "Harmonogram i budżet",
      fields: [
        { id: "tasks", type: "textarea", label: "Zadania i wydatki", required: true, limit: { unit: "chars", max: 5000 }, help: tableHelp, criterion: "budzet" },
        { id: "milestone", type: "text", label: "Kamień milowy", required: true, limit: { unit: "chars", max: 200 } },
        { id: "amountRequested", type: "number", label: "Wnioskowane dofinansowanie", required: true, unit: "zł", prefill: "preferences.amountMaxPln" },
        { id: "ownContribution", type: "number", label: "Wkład własny", required: true, unit: "%", prefill: "preferences.ownContributionPercent", criterion: "budzet" },
      ],
    },
    {
      id: "polityki-horyzontalne",
      title: "Polityki horyzontalne",
      fields: [
        { id: "equalOpportunity", type: "textarea", label: "Równość szans i niedyskryminacja", required: true, criterion: "horyzontalne" },
        { id: "charterCompliance", type: "yesno", label: "Zgodność z Kartą praw podstawowych UE", required: true, criterion: "horyzontalne" },
        { id: "disabilityConvention", type: "yesno", label: "Zgodność z Konwencją o prawach osób niepełnosprawnych", required: true, criterion: "horyzontalne" },
        { id: "sustainableDevelopment", type: "textarea", label: "Zrównoważony rozwój", required: true, criterion: "horyzontalne" },
      ],
    },
  ],
  criteria: [
    {
      id: "innowacyjnosc",
      name: "Innowacyjność przedmiotu wdrożenia",
      scoring: "0 albo 3–10 pkt, minimum 3",
      description:
        "Czy cechy i funkcje innowacji wynikają z prac B+R, dają znaczącą przewagę nad rozwiązaniami o podobnej funkcji dostępnymi na rynku polskim, są opisane mierzalnymi wskaźnikami i lepiej zaspokajają potrzeby odbiorców.",
      caveat,
    },
    {
      id: "potencjal",
      name: "Potencjał do realizacji projektu",
      scoring: "0, 3, 5 albo 7 pkt, minimum 3",
      description:
        "Czy zadania są przygotowane do realizacji, nie blokuje ich cudza własność intelektualna, firma dysponuje prawami do wyników prac B+R, a zasoby techniczne i kadrowe oraz sposób zarządzania wystarczą do realizacji.",
      caveat,
    },
    {
      id: "zapotrzebowanie",
      name: "Zapotrzebowanie rynkowe i opłacalność",
      scoring: "TAK/NIE",
      description:
        "Czy poprawnie zdefiniowano rynek docelowy: klientów, ich wymagania, rozmiar rynku, kierunki i tempo rozwoju oraz spodziewany udział, czy plan wprowadzenia na rynek jest realistyczny, a prognoza w modelu finansowym wskazuje na opłacalność.",
      caveat,
    },
    {
      id: "budzet",
      name: "Budżet projektu",
      scoring: "TAK/NIE",
      description:
        "Czy inwestycja z regionalnej pomocy inwestycyjnej spełnia definicję inwestycji początkowej i czy zapewniono wkład własny co najmniej 25% kosztów kwalifikowalnych, ze środków wolnych od wsparcia publicznego.",
      caveat,
    },
    {
      id: "efekt-zachety",
      name: "Projekt spełnia efekt zachęty",
      scoring: "TAK/NIE",
      description: "Czy realizacja żadnego z zadań nie rozpoczęła się przed dniem ani w dniu złożenia wniosku.",
      caveat,
    },
    {
      id: "horyzontalne",
      name: "Zgodność z zasadami horyzontalnymi",
      scoring: "TAK/NIE",
      description: "Równość szans i niedyskryminacja, zgodność z Kartą praw podstawowych UE i Konwencją o prawach osób niepełnosprawnych, zrównoważony rozwój.",
      caveat,
    },
  ],
  attachments: [
    { id: "model-finansowy", name: "Model finansowy", required: true, accept: [".xlsx", ".xls"], note: "Excel według wzoru z regulaminu, w 10 dni od zakwalifikowania do II etapu oceny" },
  ],
};
