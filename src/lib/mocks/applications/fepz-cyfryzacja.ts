import type { ApplicationDefinition } from "@/lib/schemas/application";
import { applicantSection } from "./common";
import { applicantGuide, applicantTips, submitGuides, summaryGuide } from "./guides";

const faq = "Na podstawie FAQ z 14.08.2025, nie pełnej listy kryteriów.";

export const fepzCyfryzacjaDefinition: ApplicationDefinition = {
  id: "fepz-cyfryzacja",
  callNumber: "FEPZ.01.06-IZ.00-001/25",
  title: "Cyfryzacja w MŚP",
  institution: "Urząd Marszałkowski Województwa Zachodniopomorskiego",
  match: { callNumbers: ["FEPZ.01.06-IZ.00-001/25"], titleIncludes: [] },
  submission: { system: "WOD2021", url: "https://wod.cst2021.gov.pl" },
  eligibility: { smeOnly: true, voivodeships: ["zachodniopomorskie"], incentiveEffect: true, deMinimis: false },
  criteriaNote: "Pełnej listy kryteriów i punktacji nie ustalono – zał. 1 do regulaminu.",
  sources: [
    { label: "Regulamin naboru", url: "https://funduszeue.wzp.pl/wp-content/uploads/2025/06/Regulamin-1_6-20250630.pdf" },
    { label: "FAQ z 14.08.2025", url: "https://funduszeue.wzp.pl/wp-content/uploads/2025/08/FEPZ.01.06-IZ.00-001_25-FAQ-14.08.2025.pdf" },
  ],
  summary: summaryGuide("WOD2021", { incentiveEffect: true }, {
    reviewers: ["Ocena ma 3 etapy: możliwość oceny merytorycznej, kryteria dopuszczalności i kryteria jakości."],
    tips: [
      "Brak formularza opisowego, testu dojrzałości cyfrowej albo oświadczenia o statusie MŚP oznacza ocenę negatywną bez wezwania do uzupełnienia.",
    ],
  }),
  submit: submitGuides.wod2021,
  sections: [
    applicantSection(applicantGuide({
      reviewers: ["Nabór nie obejmuje firm z przeważającym PKD 62.01.Z (działalność związana z oprogramowaniem)."],
      tips: ["Oświadczenie o statusie MŚP jest tu obowiązkowym załącznikiem.", applicantTips.wod2021],
    })),
    {
      id: "projekt",
      title: "Projekt",
      intro: "Podstawowe dane projektu. Nabór jest regionalny, więc instytucja sprawdza, czy projekt będzie realizowany w województwie zachodniopomorskim.",
      prepare: [
        "Adres miejsca realizacji projektu.",
        "Planowane daty rozpoczęcia i zakończenia.",
      ],
      reviewers: [
        "Ocena ma 3 etapy: możliwość oceny merytorycznej, pozostałe kryteria dopuszczalności i kryteria jakości. Pełnej listy kryteriów nie ustalono.",
      ],
      fields: [
        { id: "title", type: "text", label: "Tytuł projektu", required: true },
        { id: "shortDescription", type: "textarea", label: "Opis projektu", required: true, prefill: "preferences.projectDescription" },
        { id: "startDate", type: "date", label: "Data rozpoczęcia", required: true, prefill: "preferences.plannedStartDate" },
        { id: "endDate", type: "date", label: "Data zakończenia", required: true },
        { id: "projectPlace", type: "text", label: "Miejsce realizacji projektu", required: true, prefill: "preferences.projectVoivodeship", criterion: "obszar" },
      ],
    },
    {
      id: "cyfryzacja",
      title: "Zakres cyfryzacji",
      intro: "Opisujesz, co w firmie zostanie scyfryzowane i jak, oraz na jakiej podstawie korzystasz z oprogramowania.",
      prepare: [
        "Test dojrzałości cyfrowej PFR (PDF) – obowiązkowy załącznik.",
        "Formularz opisowy – obowiązkowy załącznik.",
        "Informację, czy oprogramowanie jest open source, czy masz do niego licencję.",
      ],
      reviewers: [
        "Prawa do oprogramowania sprawdza się już na etapie dopuszczalności, a szkolenie z kompetencji cyfrowych jest punktowane (według FAQ z 14.08.2025).",
      ],
      tips: [
        "Wynik testu dojrzałości cyfrowej nie wpływa bezpośrednio na ocenę – ważne, żeby test był dołączony.",
      ],
      fields: [
        { id: "digitalScope", type: "textarea", label: "Co zostanie scyfryzowane i jak", required: true },
        {
          id: "softwareRights",
          type: "select",
          label: "Prawa do oprogramowania",
          required: true,
          criterion: "prawa",
          options: [
            { value: "open-source", label: "Oprogramowanie open source" },
            { value: "licence", label: "Licencja" },
          ],
        },
        { id: "digitalTraining", type: "yesno", label: "Czy projekt obejmuje szkolenie z kompetencji cyfrowych?", required: true, criterion: "szkolenie" },
      ],
    },
    {
      id: "budzet",
      title: "Budżet",
      intro: "Podajesz wydatki i kwotę dofinansowania. Wydatki kwalifikowalne (koszty, które instytucja może dofinansować) muszą wynieść co najmniej 50 000 zł, a dofinansowanie najwyżej 200 000 zł.",
      prepare: [
        "Listę planowanych wydatków z kwotami.",
        "Informację, czy możesz odzyskać VAT.",
        "Dokumenty finansowe za 3 lata – nie musisz ich dołączać, jeśli sprawozdania firmy są dostępne w KRS (CI KRS).",
      ],
      tips: [
        "Dofinansowanie to do 60% wydatków dla mikro i małych firm i do 50% dla średnich – policz kwotę od wydatków kwalifikowalnych.",
      ],
      fields: [
        { id: "eligibleCosts", type: "number", label: "Wydatki kwalifikowalne", required: true, unit: "zł", help: "Co najmniej 50 000 zł" },
        { id: "amountRequested", type: "number", label: "Wnioskowane dofinansowanie", required: true, unit: "zł", help: "Najwyżej 200 000 zł", prefill: "preferences.amountMaxPln" },
        { id: "vatRecoverable", type: "yesno", label: "Czy możesz odzyskać VAT?", required: true, prefill: "preferences.vatRecoverable" },
      ],
    },
  ],
  criteria: [
    { id: "obszar", name: "Obszar realizacji projektu (2.2)", scoring: "kryterium dopuszczalności", description: "Projekt jest realizowany na terenie województwa zachodniopomorskiego.", caveat: faq },
    { id: "prawa", name: "Prawa do oprogramowania (2.14)", scoring: "kryterium dopuszczalności", description: "Oprogramowanie jest open source albo firma ma do niego licencję.", caveat: faq },
    { id: "szkolenie", name: "Szkolenie z kompetencji cyfrowych (4.9)", scoring: "punktowane, punktacji nie ustalono", description: "Projekt obejmuje szkolenie z kompetencji cyfrowych.", caveat: faq },
  ],
  attachments: [
    { id: "formularz-opisowy", name: "Formularz opisowy", required: true, note: "Brak oznacza ocenę negatywną bez wezwania do uzupełnienia" },
    { id: "test-dojrzalosci", name: "Test dojrzałości cyfrowej (PFR, PDF)", required: true, note: "Wynik nie wpływa bezpośrednio na ocenę" },
    { id: "oswiadczenie-msp", name: "Oświadczenie o statusie MŚP", required: true },
    { id: "dokumenty-finansowe", name: "Dokumenty finansowe za 3 lata", required: false, note: "Nie dotyczy firm z KRS, których sprawozdania są w CI KRS" },
  ],
};
