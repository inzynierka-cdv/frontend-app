import type { Call } from "@/lib/schemas/call";

const months = [
  "stycznia",
  "lutego",
  "marca",
  "kwietnia",
  "maja",
  "czerwca",
  "lipca",
  "sierpnia",
  "września",
  "października",
  "listopada",
  "grudnia",
];

export function formatAmount(call: Pick<Call, "amountMin" | "amountMax" | "currency">): string {
  const fmt = new Intl.NumberFormat("pl-PL");
  if (call.amountMax === null) {
    return call.amountMin ? `od ${fmt.format(call.amountMin)} ${call.currency}` : "kwota nieokreślona";
  }
  const max = `${fmt.format(call.amountMax)} ${call.currency}`;
  return call.amountMin ? `${fmt.format(call.amountMin)} – ${max}` : `do ${max}`;
}

export function regionLabel(regions: string[] | null | undefined): string {
  if (!regions || regions.length === 0) return "nie podano";
  return regions
    .map((region) => (region === "country" ? "cała Polska" : region === "eu" ? "Unia Europejska" : region))
    .join(", ");
}

// Call budgets run into billions: "350 mln PLN", "1,2 mld PLN"; smaller ones are written out.
export function formatBudget(value: number | null | undefined): string {
  if (value === null || value === undefined) return "nie podano";
  const short = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 1 });
  if (value >= 1_000_000_000) return `${short.format(value / 1_000_000_000)} mld PLN`;
  if (value >= 1_000_000) return `${short.format(value / 1_000_000)} mln PLN`;
  return `${new Intl.NumberFormat("pl-PL").format(value)} PLN`;
}

export function formatDeadline(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const [, year, month, day] = match;
  const name = months[Number(month) - 1];
  if (!name) return iso;
  return `${Number(day)} ${name} ${year}`;
}
