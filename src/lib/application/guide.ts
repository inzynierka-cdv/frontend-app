import type { StepGuide } from "@/lib/schemas/application";

export type GuideKind = "section" | "summary" | "submit";

export type GuideContent = { intro?: string; prepare?: string[]; reviewers?: string[]; tips?: string[] };

export type GuideGroup = { key: "prepare" | "reviewers" | "tips"; title: string; items: string[] };

const labels: Record<GuideKind, Record<GuideGroup["key"], string>> = {
  section: { prepare: "Przygotuj", reviewers: "Na co patrzą oceniający", tips: "Wskazówki" },
  summary: { prepare: "Co sprawdzić", reviewers: "Jak przebiega ocena", tips: "Najczęstsze braki" },
  submit: { prepare: "Przygotuj do wysyłki", reviewers: "Jak przebiega ocena", tips: "Wskazówki" },
};

export const guideHeading: Record<GuideKind, string> = {
  section: "Jak dobrze wypełnić tę część",
  summary: "Jak sprawdzić wniosek przed złożeniem",
  submit: "Jak złożyć wniosek w systemie instytucji",
};

const keys: GuideGroup["key"][] = ["prepare", "reviewers", "tips"];

export function guideGroups(guide: GuideContent, kind: GuideKind): GuideGroup[] {
  return keys
    .map((key) => ({ key, title: labels[kind][key], items: guide[key] ?? [] }))
    .filter((group) => group.items.length > 0);
}

export function guideOverview(groups: GuideGroup[]): string {
  return groups.map((group, index) => (index === 0 ? group.title : group.title.charAt(0).toLowerCase() + group.title.slice(1))).join(", ");
}

export function extendGuide(base: StepGuide, extra: GuideContent): StepGuide {
  const merge = (key: GuideGroup["key"]) => {
    const items = [...(base[key] ?? []), ...(extra[key] ?? [])];
    return items.length ? items : undefined;
  };
  return { intro: extra.intro ?? base.intro, prepare: merge("prepare"), reviewers: merge("reviewers"), tips: merge("tips") };
}
