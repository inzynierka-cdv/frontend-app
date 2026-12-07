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

export function formatDeadline(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const [, year, month, day] = match;
  const name = months[Number(month) - 1];
  if (!name) return iso;
  return `${Number(day)} ${name} ${year}`;
}
