import type { ApplicationDefinition } from "@/lib/schemas/application";
import { applicantSection, tableHelp } from "./common";
import { applicantGuide, applicantTips, submitGuides, summaryGuide } from "./guides";

export const genericDefinition: ApplicationDefinition = {
  id: "generic",
  callNumber: null,
  title: "Wniosek – części wspólne",
  institution: "",
  match: { callNumbers: [], titleIncludes: [] },
  submission: { system: "system instytucji", url: null },
  eligibility: { smeOnly: false, voivodeships: null, incentiveEffect: true, deMinimis: false },
  sources: [],
  summary: summaryGuide("systemu instytucji", { incentiveEffect: true }, {
    prepare: ["Listę załączników i oświadczeń w regulaminie naboru – Grantoo nie zna wymagań tego naboru."],
  }),
  submit: submitGuides.generic,
  sections: [
    applicantSection(applicantGuide({
      reviewers: ["W większości naborów dane firmy służą do oceny formalnej, np. czy firma jest MŚP i spełnia warunki naboru – kryteria spełnione albo nie."],
      tips: [applicantTips.generic],
    })),
    {
      id: "projekt",
      title: "Projekt",
      intro: "Tytuł, opis, daty i miejsce realizacji – od tych informacji zaczyna się prawie każdy wniosek. Instytucja dowiaduje się z nich, czego dotyczy projekt, kiedy i gdzie się odbędzie.",
      prepare: [
        "Opis projektu z preferencji – Grantoo wstawi go jako punkt wyjścia.",
        "Planowane daty i miejsce realizacji.",
      ],
      tips: [
        "Sprawdź w regulaminie naboru limity: w zależności od naboru liczy się znaki, słowa albo strony.",
        "Nie zaczynaj projektu przed złożeniem wniosku, dopóki regulamin tego nie dopuszcza – wiele naborów wymaga efektu zachęty.",
        "Panele PARP i FEO liczą Enter jako znak, a Word nie.",
      ],
      fields: [
        { id: "title", type: "text", label: "Tytuł projektu", required: true },
        { id: "shortDescription", type: "textarea", label: "Opis projektu", required: true, prefill: "preferences.projectDescription" },
        { id: "startDate", type: "date", label: "Data rozpoczęcia", required: true, prefill: "preferences.plannedStartDate" },
        { id: "endDate", type: "date", label: "Data zakończenia", required: true },
        { id: "projectPlace", type: "text", label: "Miejsce realizacji", required: true, prefill: "preferences.projectVoivodeship" },
      ],
    },
    {
      id: "problem-i-rozwiazanie",
      title: "Problem i rozwiązanie",
      intro: "Opisujesz problem, który rozwiązujesz, i co nowego wnosi Twoje rozwiązanie. W prawie każdym naborze ta część jest oceniana merytorycznie – w naborach UE nazywa się Excellence.",
      reviewers: [
        "Kryteria oceny zwykle sprowadzają się do trzech pytań: czy rozwiązanie jest dobre i nowe (Excellence), jaki ma wpływ (Impact) i czy da się je zrealizować (Implementation). Sprawdź w regulaminie naboru, jak dokładnie.",
      ],
      fields: [
        { id: "problem", type: "textarea", label: "Jaki problem rozwiązuje projekt", required: true },
        { id: "solution", type: "textarea", label: "Na czym polega rozwiązanie i co jest w nim nowego", required: true },
      ],
    },
    {
      id: "rynek",
      title: "Rynek i konkurencja",
      intro: "Kim są klienci, jak duży jest rynek i kto już oferuje coś podobnego.",
      reviewers: [
        "Ta część zwykle należy do oceny wpływu (Impact).",
      ],
      fields: [
        { id: "market", type: "textarea", label: "Klienci i rynek", required: true },
        { id: "competition", type: "textarea", label: "Konkurencja", required: true },
      ],
    },
    {
      id: "realizacja",
      title: "Realizacja",
      intro: "Plan pracy z zadaniami i kamieniami milowymi (mierzalnymi punktami kontrolnymi) oraz zespół, który go wykona.",
      reviewers: [
        "Ta część zwykle należy do oceny realizacji (Implementation).",
      ],
      tips: [
        "W wielu systemach plan pracy i zespół wpisuje się w tabele – tu przygotuj je skrótowo.",
      ],
      fields: [
        { id: "workPlan", type: "textarea", label: "Plan pracy", required: true, help: tableHelp },
        { id: "team", type: "textarea", label: "Zespół", required: true, help: tableHelp },
      ],
    },
    {
      id: "budzet",
      title: "Budżet",
      intro: "Kwota, o którą wnioskujesz, wkład własny i VAT. Jeśli nabór daje stałą kwotę ryczałtową, budżet jest uproszczony.",
      tips: [
        "Sprawdź w regulaminie naboru maksymalną kwotę, poziom dofinansowania i to, czy VAT jest kosztem kwalifikowalnym.",
      ],
      fields: [
        { id: "amountRequested", type: "number", label: "Wnioskowana kwota", required: true, unit: "zł", prefill: "preferences.amountMaxPln" },
        { id: "ownContribution", type: "number", label: "Wkład własny", required: true, unit: "%", prefill: "preferences.ownContributionPercent" },
        { id: "vatRecoverable", type: "yesno", label: "Czy możesz odzyskać VAT?", required: true, prefill: "preferences.vatRecoverable" },
      ],
    },
  ],
  criteria: [],
  attachments: [{ id: "oswiadczenie-msp", name: "Oświadczenie o statusie MŚP", required: false, note: "Sprawdź w regulaminie, czy nabór go wymaga" }],
};
