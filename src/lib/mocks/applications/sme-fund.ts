import type { ApplicationDefinition } from "@/lib/schemas/application";
import { applicantSection } from "./common";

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
  sections: [
    applicantSection(),
    {
      id: "voucher",
      title: "Voucher",
      description:
        "Kolejność jest ważna: najpierw voucher, potem zgłoszenie i opłata, aktywacja w ciągu miesiąca, na końcu wniosek o zwrot. Opłata przed voucherem nie zostanie zwrócona.",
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
      description: "Dane z wyciągu bankowego, który dołączasz do wniosku.",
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
