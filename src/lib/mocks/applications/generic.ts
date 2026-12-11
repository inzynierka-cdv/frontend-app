import type { ApplicationDefinition } from "@/lib/schemas/application";
import { applicantSection, tableHelp } from "./common";

export const genericDefinition: ApplicationDefinition = {
  id: "generic",
  callNumber: null,
  title: "Wniosek – części wspólne",
  institution: "",
  match: { callNumbers: [], titleIncludes: [] },
  submission: { system: "system instytucji", url: null },
  eligibility: { smeOnly: false, voivodeships: null, incentiveEffect: true, deMinimis: false },
  sources: [],
  sections: [
    applicantSection(),
    {
      id: "projekt",
      title: "Projekt",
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
      fields: [
        { id: "problem", type: "textarea", label: "Jaki problem rozwiązuje projekt", required: true },
        { id: "solution", type: "textarea", label: "Na czym polega rozwiązanie i co jest w nim nowego", required: true },
      ],
    },
    {
      id: "rynek",
      title: "Rynek i konkurencja",
      fields: [
        { id: "market", type: "textarea", label: "Klienci i rynek", required: true },
        { id: "competition", type: "textarea", label: "Konkurencja", required: true },
      ],
    },
    {
      id: "realizacja",
      title: "Realizacja",
      fields: [
        { id: "workPlan", type: "textarea", label: "Plan pracy", required: true, help: tableHelp },
        { id: "team", type: "textarea", label: "Zespół", required: true, help: tableHelp },
      ],
    },
    {
      id: "budzet",
      title: "Budżet",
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
