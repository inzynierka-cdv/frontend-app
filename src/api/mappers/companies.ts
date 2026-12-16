import type { components } from "../generated/schema";
import { activityProfileSchema, type ActivityProfile, type CompanyPrefill, type LegalForm } from "@/lib/schemas/company";
import { voivodeships } from "@/lib/labels";

type CompanyLookupResponse = components["schemas"]["CompanyLookupResponse"] & {
  started_on?: string | null;
};
type Address = components["schemas"]["Address"];

function toLegalForm(value: string | null | undefined): LegalForm | undefined {
  if (!value) return undefined;
  const v = value.toUpperCase();
  if (v.includes("OGRANICZON")) return "SP_ZOO";
  if (v.includes("KOMANDYTOWA")) return "SP_KOMANDYTOWA";
  if (v.includes("JAWNA")) return "SP_JAWNA";
  if (v.includes("CYWILNA")) return "SC";
  if (v.includes("AKCYJNA")) return "SA";
  if (v.includes("FIZYCZN") || v.includes("CEIDG")) return "JDG";
  return "OTHER";
}

function toStreet(address: Address): string {
  const number = [address.house_number, address.apartment_number].filter(Boolean).join("/");
  return [address.street, number].filter(Boolean).join(" ");
}

// Codes this frontend does not know (a newer backend) are dropped rather than failing the form
function toActivityProfiles(values: string[] | undefined): ActivityProfile[] {
  return (values ?? []).flatMap((value) => {
    const parsed = activityProfileSchema.safeParse(value);
    return parsed.success ? [parsed.data] : [];
  });
}

function toVoivodeship(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const v = value.toLowerCase().replace(/^województwo\s+/, "").trim();
  return voivodeships.includes(v) ? v : undefined;
}

export function toCompanyPrefill(data: CompanyLookupResponse): CompanyPrefill {
  const primaryPkd = data.pkd.find((p) => p.primary) ?? data.pkd[0];

  const prefill: CompanyPrefill = {
    nip: data.nip ?? undefined,
    name: data.name ?? undefined,
    regon: data.regon ?? undefined,
    krs: data.krs ?? undefined,
    legalForm: toLegalForm(data.legal_form),
    street: data.address ? toStreet(data.address) : undefined,
    postalCode: data.address?.postal_code ?? undefined,
    city: data.address?.city ?? undefined,
    voivodeship: toVoivodeship(data.address?.voivodeship),
    pkdMain: primaryPkd?.code,
    pkd: data.pkd.map((p) => p.code).filter(Boolean),
    activityProfiles: toActivityProfiles(data.activity_profiles),
    startedOn: data.started_on ?? undefined,
    // Only CEIDG gives the municipality's code; KRS gives its name, which the user picks in the form
    seatTeryt: data.address?.teryt && /^\d{7}$/.test(data.address.teryt) ? data.address.teryt : undefined,
  };

  return Object.fromEntries(
    Object.entries(prefill).filter(
      ([, value]) => value !== undefined && value !== "" && !(Array.isArray(value) && value.length === 0),
    ),
  ) as CompanyPrefill;
}