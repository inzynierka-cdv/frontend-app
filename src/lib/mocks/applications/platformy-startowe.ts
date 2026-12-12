import type { ApplicationDefinition } from "@/lib/schemas/application";
import { applicantSection, tableHelp } from "./common";
import { applicantGuide, applicantTips, enterTip, lsiParpSummary, submitGuides, summaryGuide } from "./guides";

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
  summary: summaryGuide("LSI PARP", { incentiveEffect: true }, {
    reviewers: [
      "Kryterium zgodności z Kartą praw podstawowych (nr 12) nie podlega uzupełnieniu – błędu nie poprawisz po złożeniu.",
      ...lsiParpSummary.reviewers,
    ],
    tips: ["Raport z inkubacji startupu.", ...lsiParpSummary.tips],
  }),
  submit: submitGuides.lsiParp,
  sections: [
    applicantSection(
      applicantGuide({
        prepare: ["Formę własności, adres korespondencyjny i adres do doręczeń elektronicznych (ADE) – wzór wniosku pyta też o nie."],
        reviewers: ["Nabór obejmuje województwa Polski Wschodniej: lubelskie, podkarpackie, podlaskie, świętokrzyskie i warmińsko-mazurskie."],
        tips: [applicantTips.lsiParp],
      }),
      [
      { id: "vatRecoverable", type: "yesno", label: "Czy możesz odzyskać VAT?", required: true, prefill: "preferences.vatRecoverable" },
    ]),
    {
      id: "informacje-o-projekcie",
      title: "Informacje o projekcie",
      intro: "Podstawowe dane projektu i platforma startowa, w której startup przeszedł inkubację. Nabór jest dla startupów po inkubacji, dlatego raport z niej jest obowiązkowym załącznikiem.",
      prepare: [
        "Raport z inkubacji startupu.",
        "Nazwę platformy startowej – w LSI wybierasz ją z listy.",
        "Opis projektu do 4000 znaków.",
      ],
      reviewers: [
        "Pełnych kryteriów nie ustalono (zał. 1 do regulaminu). Wiadomo, że ocena jest punktowa i obejmuje Panel KOP – spotkanie komisji z udziałem wnioskodawcy.",
      ],
      tips: [
        enterTip,
      ],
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
      intro: "Instytucja pyta, czy projekt wpisuje się w inteligentną specjalizację (RIS – dziedziny gospodarki, które województwa wybrały do wspierania) wspólną dla co najmniej 2 województw. W LSI w tej części podajesz też PKD projektu.",
      prepare: [
        "PKD w dwóch wersjach: 2007 i 2025.",
        "Nazwy specjalizacji z co najmniej 2 województw, w które wpisuje się projekt.",
      ],
      tips: [
        "Na uzasadnienie zgodności z RIS masz do 2000 znaków.",
      ],
      fields: [
        { id: "sharedRis", type: "yesno", label: "Czy projekt wpisuje się w inteligentną specjalizację wspólną dla co najmniej 2 województw?", required: true },
        { id: "risJustification", type: "textarea", label: "Uzasadnienie zgodności z inteligentną specjalizacją", required: true, limit: chars(2000) },
      ],
    },
    {
      id: "innowacja",
      title: "Opis innowacji",
      intro: "Pięć pól po 5000 znaków: opis innowacji, oferta konkurencji, nowe cechy produktu, przydatność dla odbiorców i badanie innowacyjności. Tu pokazujesz, czym produkt różni się od tego, co już jest na rynku.",
      prepare: [
        "Nazwę produktu (do 200 znaków).",
        "Listę konkurencyjnych produktów i ich cech.",
        "Materiał do pola „Badanie innowacyjności” – wzór wniosku ma na nie osobne pole.",
      ],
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
      intro: "Opisujesz, jak startup będzie zarabiał i jak wprowadzi produkt na rynek. W LSI to 5 pól po 5000 znaków – tu przygotujesz całość w jednym miejscu.",
      prepare: [
        "Kto płaci za produkt, ile i jakimi kanałami do niego dotrzesz.",
      ],
      fields: [
        { id: "businessModel", type: "textarea", label: "Model biznesowy i jego wdrożenie", required: true, limit: chars(5000), help: "W LSI to 5 pól po 5000 znaków" },
      ],
    },
    {
      id: "zasoby",
      title: "Zasoby",
      intro: "Instytucja sprawdza, kto zrealizuje projekt i czym. W LSI każde stanowisko to osobny wiersz z obowiązkami i doświadczeniem.",
      prepare: [
        "Opis struktury zespołu (do 3000 znaków).",
        "Dla każdego stanowiska: obowiązki i doświadczenie (po 3000 znaków).",
        "Zasoby materialne i WNiP (wartości niematerialne i prawne): nazwa do 500 znaków, przeznaczenie do 2000.",
      ],
      fields: [
        { id: "teamStructure", type: "textarea", label: "Struktura zespołu", required: true, limit: chars(3000) },
        { id: "positions", type: "textarea", label: "Stanowiska, obowiązki i doświadczenie", required: true, help: tableHelp },
        { id: "materialResources", type: "textarea", label: "Zasoby materialne i wartości niematerialne", required: false, help: tableHelp },
      ],
    },
    {
      id: "wklad-wlasny",
      title: "Wkład własny",
      intro: "Dofinansowanie wynosi do 85%, maksymalnie 600 000 zł, więc co najmniej 15% kosztów pokrywasz sam. Instytucja chce wiedzieć, skąd weźmiesz te pieniądze.",
      prepare: [
        "Wysokość wkładu w procentach.",
        "Źródło pieniędzy na wkład.",
      ],
      tips: [
        "Uzasadnienie wkładu ma do 2000 znaków, a źródło do 1000.",
      ],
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
