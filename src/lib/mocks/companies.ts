import type { CompanyLookup } from "@/lib/schemas/company";

export const mockRegistry: Record<string, CompanyLookup> = {
  "1111111111": {
    nip: "1111111111", name: "Przykładowa Spółka z o.o.", regon: "123456789",
    krs: "0000123456", legalForm: "SP_ZOO", street: "ul. Testowa 1",
    postalCode: "00-001", city: "Warszawa", voivodeship: "mazowieckie",
    pkdMain: "62.01.Z",
  },
  "2222222222": {
    nip: "2222222222", name: "Jan Kowalski Usługi IT (przykład)", regon: "987654321",
    krs: "", legalForm: "JDG", street: "ul. Próbna 5",
    postalCode: "30-001", city: "Kraków", voivodeship: "małopolskie",
    pkdMain: "62.02.Z",
  },
};