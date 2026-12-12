import Icon from "@/components/ui/Icon";
import { guideHeading, guideOverview, type GuideGroup as Group, type GuideKind } from "@/lib/application/guide";
import GuideGroup from "./GuideGroup";

export default function StepGuide({ kind, groups }: { kind: GuideKind; groups: Group[] }) {
  return (
    <details data-testid="step-guide" className="group mt-4 max-w-[62ch] rounded-control border border-line bg-surface-muted">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-control px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 items-start gap-2.5">
          <Icon name="info" className="mt-0.5 size-4 shrink-0 text-ink-muted" />
          <span className="min-w-0">
            <span className="block text-sm font-medium text-ink">{guideHeading[kind]}</span>
            <span className="block text-[13px] text-pretty text-ink-subtle">{guideOverview(groups)}</span>
          </span>
        </span>
        <Icon name="chevron-down" className="shrink-0 text-ink-subtle transition-transform duration-150 group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-5 border-t border-line px-4 py-4">
        {groups.map((group) => (
          <GuideGroup key={group.key} title={group.title} items={group.items} />
        ))}
      </div>
    </details>
  );
}
