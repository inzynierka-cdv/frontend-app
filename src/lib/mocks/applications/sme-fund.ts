import type { ApplicationDefinition } from "@/lib/schemas/application";
import { applicantSection } from "./common";
import { applicantGuide, submitGuides, summaryGuide } from "./guides";

export const smeFundDefinition: ApplicationDefinition = {
  id: "sme-fund",
  callNumber: null,
  title: "SME Fund 2026 – Ideas Powered for Business",
  institution: "EUIPO",
  match: { callNumbers: [], titleIncludes: ["sme fund"] },
  submission: { system: "portal SME Fund", url: null },
  eligibility: { smeOnly: true, voivodeships: null, incentiveEffect: false, deMinimis: false },
  criteriaNote: "Oceny merytorycznej nie ustalono – źródła mówią tylko o przyznawaniu do wyczerpania środków.",
  sources: [
    {
      label: "IP Helpdesk – otwarcie SME Fund 2026",
      url: "https://intellectual-property-helpdesk.ec.europa.eu/news-events/news/applications-are-open-2026-sme-fund-2026-02-10_en",
    },
  ],
  summary: summaryGuide("portalu SME Fund", { incentiveEffect: false }, {
    reviewers: ["Nie ma oceny merytorycznej – vouchery są przyznawane do wyczerpania puli."],
    tips: ["Opłata za zgłoszenie wniesiona przed otrzymaniem vouchera.", "Brak zaświadczenia o numerze VAT albo wyciągu bankowego."],
  }),
  submit: submitGuides.smeFund,
  sections: [
    applicantSection(applicantGuide({ prepare: ["Zaświadczenie o numerze VAT – to jeden z dwóch dokumentów wniosku."] })),
    {
      id: "voucher",
      title: "Voucher",
      intro: "Wybierasz voucher, czyli bon, który zwraca część opłat za ochronę własności intelektualnej: znaków towarowych, wzorów, patentów albo odmian roślin.",
      prepare: [
        "Co dokładnie chcesz chronić i w jakim urzędzie to zgłosisz.",
      ],
      reviewers: [
        "Źródła nie opisują oceny merytorycznej – vouchery są przyznawane do wyczerpania puli.",
      ],
      tips: [
        "Kolejność jest ważna: najpierw voucher, potem zgłoszenie i opłata, aktywacja w ciągu miesiąca, na końcu wniosek o zwrot. Opłata przed voucherem nie zostanie zwrócona.",
        "Przy zgłoszeniu przez WIPO zwrot za znaki i wzory to 50%, a nie 75%.",
      ],
      fields: [
        {
          id: "voucherType",
          type: "select",
          label: "Rodzaj vouchera",
          required: true,
          options: [
            { value: "ip-scan", label: "IP Scan – 90%, maks. 1530 EUR" },
            { value: "trademarks", label: "Znaki towarowe i wzory – 75%, maks. 700 EUR" },
            { value: "patents", label: "Patenty – 75%, 1000 EUR + 2500 EUR (EPO)" },
            { value: "plant-varieties", label: "Odmiany roślin – maks. 1500 EUR" },
          ],
        },
        { id: "plannedFiling", type: "textarea", label: "Co i gdzie chcesz zgłosić", required: true },
      ],
    },
    {
      id: "dane-do-zwrotu",
      title: "Dane do zwrotu",
      intro: "Dane rachunku, na który przyjdzie zwrot. Przepisz je z wyciągu bankowego – to drugi z dwóch dokumentów wniosku.",
      prepare: [
        "Wyciąg bankowy z nazwą banku, właścicielem rachunku, IBAN i BIC.",
      ],
      tips: [
        "IBAN to międzynarodowy numer rachunku, a BIC (SWIFT) to kod banku – oba znajdziesz na wyciągu albo w bankowości internetowej.",
      ],
      fields: [
        { id: "bankName", type: "text", label: "Nazwa banku", required: true },
        { id: "accountHolder", type: "text", label: "Właściciel rachunku", required: true },
        { id: "iban", type: "text", label: "IBAN", required: true },
        { id: "bic", type: "text", label: "BIC", required: true },
      ],
    },
  ],
  criteria: [],
  attachments: [
    { id: "zaswiadczenie-vat", name: "Zaświadczenie o numerze VAT", required: true },
    { id: "wyciag-bankowy", name: "Wyciąg bankowy", required: true, note: "Bank, właściciel, IBAN, BIC" },
  ],
};
