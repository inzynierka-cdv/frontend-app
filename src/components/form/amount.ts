const fmt = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 2 });

export function formatInputAmount(value: unknown, currency: string): string | null {
  if (typeof value !== "number" || !Number.isFinite(value) || Math.abs(value) < 10000) return null;
  return `${fmt.format(value)} ${currency}`;
}
