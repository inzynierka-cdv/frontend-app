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

const WARSAW = "Europe/Warsaw";
const DAY_MS = 86_400_000;

const importedAtFormat = new Intl.DateTimeFormat("pl-PL", {
  timeZone: WARSAW,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const warsawDay = new Intl.DateTimeFormat("en-CA", { timeZone: WARSAW, year: "numeric", month: "2-digit", day: "2-digit" });
const relativeFormat = new Intl.RelativeTimeFormat("pl", { numeric: "auto" });

export const importedAtHint =
  "Data i godzina, kiedy nabór pojawił się w Grantoo po pobraniu i przetworzeniu danych ze źródła. To nie jest data ogłoszenia naboru przez instytucję.";

function moment(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const time = Date.parse(iso);
  return Number.isNaN(time) ? null : time;
}

function dayInWarsaw(time: number): number {
  return Date.parse(warsawDay.format(time)) / DAY_MS;
}

export function formatImportedAt(iso: string | null | undefined): string | null {
  const time = moment(iso);
  return time === null ? null : importedAtFormat.format(time);
}

export function importedAgo(iso: string | null | undefined, now: number): string | null {
  const time = moment(iso);
  if (time === null) return null;
  const days = Math.max(0, dayInWarsaw(now) - dayInWarsaw(time));
  if (days < 7) return relativeFormat.format(-days, "day");
  if (days < 30) return relativeFormat.format(-Math.floor(days / 7), "week");
  if (days < 365) return relativeFormat.format(-Math.floor(days / 30), "month");
  return relativeFormat.format(-Math.floor(days / 365), "year");
}

export function formatDeadline(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const [, year, month, day] = match;
  const name = months[Number(month) - 1];
  if (!name) return iso;
  return `${Number(day)} ${name} ${year}`;
}
