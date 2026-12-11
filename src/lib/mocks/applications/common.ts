import type { ApplicationField, Section } from "@/lib/schemas/application";

export const applicantFields: ApplicationField[] = [
  { id: "companyName", type: "text", label: "Nazwa wnioskodawcy", required: true, prefill: "company.name" },
  { id: "nip", type: "text", label: "NIP", required: true, prefill: "company.nip" },
  { id: "regon", type: "text", label: "REGON", required: true, prefill: "company.regon" },
  { id: "krs", type: "text", label: "KRS", required: false, prefill: "company.krs", help: "Jeśli firma jest w KRS" },
  { id: "legalForm", type: "text", label: "Forma prawna", required: true, prefill: "company.legalForm" },
  { id: "address", type: "text", label: "Adres siedziby", required: true, prefill: "company.address" },
  { id: "voivodeship", type: "text", label: "Województwo siedziby", required: true, prefill: "company.voivodeship" },
  { id: "pkdMain", type: "text", label: "PKD przeważające", required: true, prefill: "company.pkdMain" },
  { id: "startedOn", type: "date", label: "Data rozpoczęcia działalności", required: true, prefill: "company.startedOn" },
  {
    id: "companySize",
    type: "text",
    label: "Wielkość przedsiębiorstwa",
    required: true,
    prefill: "company.size",
    help: "Wyliczona z zatrudnienia, obrotu i sumy bilansowej w profilu firmy",
  },
  { id: "contactEmail", type: "text", label: "E-mail osoby do kontaktu", required: true, prefill: "account.email" },
];

export function applicantSection(extra: ApplicationField[] = []): Section {
  return {
    id: "wnioskodawca",
    title: "Wnioskodawca",
    description: "Dane firmy z profilu. Sprawdź je z dokumentami rejestrowymi.",
    fields: [...applicantFields, ...extra],
  };
}

export const yesNoNote = "W systemie instytucji to pole wyboru TAK/NIE";
export const tableHelp = "W systemie instytucji to tabela – tu opisz skrótowo";
