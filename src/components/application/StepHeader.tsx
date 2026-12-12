import type { ReactNode } from "react";
import { cx } from "@/components/ui/cx";
import { guideGroups, type GuideContent, type GuideKind } from "@/lib/application/guide";
import StepGuide from "./StepGuide";

export default function StepHeader({
  title,
  guide,
  kind,
  icon,
}: {
  title: string;
  guide?: GuideContent;
  kind: GuideKind;
  icon?: ReactNode;
}) {
  const groups = guide ? guideGroups(guide, kind) : [];
  return (
    <div className="px-5 pt-6 sm:px-7">
      {icon}
      <h2 className={cx("font-serif text-2xl font-medium tracking-tight text-balance text-ink", icon ? "mt-4" : undefined)}>{title}</h2>
      {guide?.intro && (
        <p data-testid="step-description" className="mt-1 max-w-[62ch] text-sm leading-relaxed text-pretty text-ink-muted">
          {guide.intro}
        </p>
      )}
      {groups.length > 0 && <StepGuide key={title} kind={kind} groups={groups} />}
    </div>
  );
}
