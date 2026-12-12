import Icon from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import type { StepItem } from "@/lib/application/progress";
import StepLinks from "./StepLinks";
import { stepNoteTone } from "./stepNoteTone";

export default function StepList({
  steps,
  current,
  href,
}: {
  steps: StepItem[];
  current: string;
  href: (id: string) => string;
}) {
  const index = Math.max(0, steps.findIndex((s) => s.id === current));
  const active = steps[index];

  return (
    <nav aria-label="Kroki wniosku" className="min-w-0">
      <div className="hidden lg:sticky lg:top-6 lg:block">
        <StepLinks steps={steps} current={current} href={href} />
      </div>
      <details key={current} className="group rounded-control border border-line-strong bg-surface lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span className="block text-[13px] text-ink-subtle">
              Krok {index + 1} z {steps.length}
            </span>
            <span className="block text-[15px] font-medium text-ink">{active?.title}</span>
            {active && <span className={cx("block text-[13px]", stepNoteTone[active.note.tone])}>{active.note.text}</span>}
          </span>
          <Icon name="chevron-down" className="text-ink-subtle transition-transform duration-150 group-open:rotate-180" />
        </summary>
        <div className="border-t border-line p-1.5">
          <StepLinks steps={steps} current={current} href={href} />
        </div>
      </details>
    </nav>
  );
}
