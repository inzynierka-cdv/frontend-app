import Link from "next/link";
import { cx } from "@/components/ui/cx";
import type { StepItem } from "@/lib/application/progress";
import StepMarker from "./StepMarker";
import { stepNoteTone } from "./stepNoteTone";

export default function StepLinks({
  steps,
  current,
  href,
}: {
  steps: StepItem[];
  current: string;
  href: (id: string) => string;
}) {
  return (
    <ol className="flex flex-col gap-0.5">
      {steps.map((step, index) => {
        const active = step.id === current;
        return (
          <li key={step.id}>
            <Link
              href={href(step.id)}
              scroll={false}
              aria-current={active ? "step" : undefined}
              className={cx(
                "flex gap-3 rounded-control px-3 py-2 text-sm transition-colors duration-150 ease-out",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                active ? "bg-active font-medium text-ink" : "text-ink-muted hover:bg-surface-muted hover:text-ink",
              )}
            >
              <StepMarker index={index} state={active ? "current" : step.note.tone === "done" ? "done" : "todo"} />
              <span className="min-w-0">
                <span className="block text-pretty">{step.title}</span>
                <span className={cx("block text-[13px] font-normal", stepNoteTone[step.note.tone])}>{step.note.text}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
