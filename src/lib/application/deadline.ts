import { plural } from "./plural";

export type DeadlineInfo = {
  daysLeft: number | null;
  tone: "neutral" | "warning" | "danger";
  label: string;
};

function parseDeadline(deadline: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(deadline);
  if (!match) return null;
  const [, y, m, d, hh, mm] = match;
  return new Date(Number(y), Number(m) - 1, Number(d), Number(hh ?? 0), Number(mm ?? 0));
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export function deadlineInfo(deadline: string | null, now: Date): DeadlineInfo {
  const date = deadline ? parseDeadline(deadline) : null;
  if (!date) return { daysLeft: null, tone: "neutral", label: "termin nieokreślony" };

  const daysLeft = Math.round((startOfDay(date) - startOfDay(now)) / 86_400_000);
  if (daysLeft < 0) return { daysLeft, tone: "danger", label: "po terminie" };
  if (daysLeft === 0) return { daysLeft, tone: "danger", label: "ostatni dzień" };
  const label =
    daysLeft === 1 ? "został 1 dzień" : `${plural(daysLeft, ["zostało", "zostały", "zostało"])} ${daysLeft} dni`;
  return { daysLeft, tone: daysLeft > 14 ? "neutral" : "warning", label };
}

const pad = (n: number) => String(n).padStart(2, "0");

export function formatDeadlineDate(deadline: string): string {
  const date = parseDeadline(deadline);
  if (!date) return deadline;
  const day = `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
  return deadline.includes("T") ? `${day}, ${pad(date.getHours())}:${pad(date.getMinutes())}` : day;
}
