import type { CompanyProfile } from "@/api/clients/companies";
import type { ApplicationDefinition, ApplicationDraft } from "@/lib/schemas/application";
import { projectDetailDefaults, type Preferences } from "@/lib/schemas/preferences";

export const company: CompanyProfile = {
  nip: "5250000000",
  name: "Przykładowa Sp. z o.o.",
  regon: "",
  krs: "",
  legalForm: "SP_ZOO",
  street: "Prosta 1",
  postalCode: "00-001",
  city: "Warszawa",
  voivodeship: "mazowieckie",
  pkdMain: "28.29.Z",
  startedOn: "2019-03-01",
  employees: 24,
  turnoverEur: 3_000_000,
  balanceSheetEur: 2_500_000,
  turnoverPrevEur: 2_800_000,
  balancePrevEur: 2_200_000,
  hasLinkedEnterprises: false,
  linkedEnterprisesNote: "",
  status: null,
  vatStatus: null,
  sources: [],
  fetchedAt: null,
  sizeCategory: "SMALL",
};

export const preferences: Preferences = {
  projectDescription: "Moduł predykcji awarii linii pakującej.",
  themes: ["R_AND_D"],
  projectVoivodeship: "mazowieckie",
  amountMinPln: 500_000,
  amountMaxPln: 2_000_000,
  supportForms: ["GRANT"],
  alreadyStarted: "NO",
  plannedStartDate: "2027-02-01",
  ownContributionPercent: 40,
  vatRecoverable: "YES",
  otherPublicAidSameCosts: "NO",
  deMinimisLast3YearsEur: 0,
  inDifficulty: "NO",
  recoveryOrderPending: "NO",
  taxOrZusArrears: "NO",
  sanctionsLinks: "NO",
  ...projectDetailDefaults,
};

export const definition: ApplicationDefinition = {
  id: "t",
  callNumber: null,
  title: "T",
  institution: "I",
  match: { callNumbers: [], titleIncludes: [] },
  submission: { system: "LSI", url: null },
  eligibility: { smeOnly: true, voivodeships: null, incentiveEffect: true, deMinimis: false },
  sources: [],
  sections: [
    {
      id: "wnioskodawca",
      title: "Wnioskodawca",
      fields: [
        { id: "companyName", type: "text", label: "Nazwa", required: true, prefill: "company.name" },
        { id: "address", type: "text", label: "Adres", required: true, prefill: "company.address" },
        { id: "legalForm", type: "text", label: "Forma prawna", required: true, prefill: "company.legalForm" },
        { id: "companySize", type: "text", label: "Wielkość", required: true, prefill: "company.size" },
        { id: "regon", type: "text", label: "REGON", required: true, prefill: "company.regon" },
        { id: "contactEmail", type: "text", label: "E-mail", required: true, prefill: "account.email" },
      ],
    },
    {
      id: "projekt",
      title: "Projekt",
      fields: [
        { id: "shortDescription", type: "textarea", label: "Opis", required: true, prefill: "preferences.projectDescription" },
        { id: "amount", type: "number", label: "Kwota", required: true, unit: "zł", prefill: "preferences.amountMaxPln" },
        { id: "vat", type: "yesno", label: "VAT", required: true, prefill: "preferences.vatRecoverable" },
        { id: "title", type: "text", label: "Tytuł", required: true },
      ],
    },
  ],
  criteria: [],
  attachments: [],
};

export function emptyDraft(overrides: Partial<ApplicationDraft> = {}): ApplicationDraft {
  return {
    version: 1,
    callId: "c1",
    definitionId: "t",
    call: { title: "Nabór", institution: "PARP", deadline: null, url: "https://example.com" },
    answers: {},
    prefilled: {},
    status: "in_progress",
    createdAt: "2026-12-11T10:00:00.000Z",
    savedAt: "2026-12-11T10:00:00.000Z",
    ...overrides,
  };
}
