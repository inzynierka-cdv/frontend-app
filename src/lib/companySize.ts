import type { SizeCategory } from "@/lib/schemas/company";

export function estimateSize(
  employees: number,
  turnoverEur: number,
  balanceSheetEur: number,
): SizeCategory {
  // limit zatrudnienia ORAZ (obrót LUB bilans)
  const fits = (maxEmployees: number, maxTurnover: number, maxBalance: number) =>
    employees < maxEmployees &&
    (turnoverEur <= maxTurnover || balanceSheetEur <= maxBalance);

  if (fits(10, 2_000_000, 2_000_000)) return "MICRO";
  if (fits(50, 10_000_000, 10_000_000)) return "SMALL";
  if (fits(250, 50_000_000, 43_000_000)) return "MEDIUM";
  return "LARGE";
}