import { estimateSize } from "@/lib/companySize";
import type { ApplicationDefinition } from "@/lib/schemas/application";
import type { Preferences } from "@/lib/schemas/preferences";
import { groupDigits } from "./count";
import { formatDeadlineDate } from "./deadline";
import type { PrefillContext } from "./prefill";

export type EligibilityWarning = {
  id: "size" | "region" | "incentive" | "exclusion" | "deMinimis" | "founded";
  tone: "warning" | "danger";
  title: string;
  body: string;
};

const exclusions: { key: keyof Preferences; label: string }[] = [
  { key: "inDifficulty", label: "trudna sytuacja ekonomiczna" },
  { key: "recoveryOrderPending", label: "nakaz zwrotu pomocy publicznej" },
  { key: "taxOrZusArrears", label: "zaległości w podatkach lub ZUS" },
  { key: "sanctionsLinks", label: "powiązania z podmiotami objętymi sankcjami" },
];

export function eligibilityWarnings(def: ApplicationDefinition, ctx: PrefillContext): EligibilityWarning[] {
  const { company, preferences } = ctx;
  const rules = def.eligibility;
  const warnings: EligibilityWarning[] = [];

  if (rules.smeOnly && company && estimateSize(company.employees, company.turnoverEur, company.balanceSheetEur) === "LARGE") {
    warnings.push({
      id: "size",
      tone: "danger",
      title: "Nabór jest tylko dla MŚP",
      body: "Według profilu firma jest duża. Sprawdź zatrudnienie, obrót, sumę bilansową i powiązania z innymi firmami.",
    });
  }

  const place = preferences?.projectVoivodeship || company?.voivodeship;
  if (rules.voivodeships && place && !rules.voivodeships.includes(place)) {
    warnings.push({
      id: "region",
      tone: "warning",
      title: "Projekt poza obszarem naboru",
      body: `Nabór obejmuje województwa: ${rules.voivodeships.join(", ")}. Projekt jest w województwie ${place}.`,
    });
  }

  if (rules.incentiveEffect && preferences?.alreadyStarted === "YES") {
    warnings.push({
      id: "incentive",
      tone: "warning",
      title: "W preferencjach zaznaczono, że projekt już się zaczął.",
      body: "Nabór wymaga, żeby prace nie zaczęły się przed złożeniem wniosku (efekt zachęty). Sprawdź datę rozpoczęcia.",
    });
  }

  const found = preferences ? exclusions.filter(({ key }) => preferences[key] === "YES") : [];
  if (found.length > 0) {
    warnings.push({
      id: "exclusion",
      tone: "danger",
      title: "Możliwe wykluczenie z naboru",
      body: `W preferencjach zaznaczono: ${found.map((e) => e.label).join(", ")}. Firmy w takiej sytuacji zwykle nie mogą dostać dofinansowania – sprawdź regulamin.`,
    });
  }

  const aid = preferences?.deMinimisLast3YearsEur;
  if (rules.deMinimis && aid && aid > 0) {
    warnings.push({
      id: "deMinimis",
      tone: "warning",
      title: "Nabór udziela pomocy de minimis",
      body: `W ostatnich 3 latach firma dostała ${groupDigits(aid)} EUR pomocy de minimis. Sprawdź, czy zmieścisz się w limicie.`,
    });
  }

  if (rules.foundedNotAfter && company?.startedOn && company.startedOn > rules.foundedNotAfter) {
    warnings.push({
      id: "founded",
      tone: "danger",
      title: "Firma założona po dacie granicznej",
      body: `Nabór przyjmuje firmy założone najpóźniej ${formatDeadlineDate(rules.foundedNotAfter)}. W profilu: ${formatDeadlineDate(company.startedOn)}.`,
    });
  }

  return warnings;
}
