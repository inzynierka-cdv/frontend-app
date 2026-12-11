import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import type { StepNote } from "@/lib/application/progress";

export type StepItem = { id: string; title: string; note: StepNote };

const noteTone: Record<StepNote["tone"], string> = {
  done: "text-ink-subtle",
  todo: "text-ink-subtle",
  missing: "text-warning",
  danger: "text-danger",
};

function Marker({ index, state }: { index: number; state: "done" | "current" | "todo" }) {
  if (state === "done") {
    return (
      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success-soft text-success">
        <Icon name="check" className="size-3" />
      </span>
    );
  }
  return (
    <span
      className={cx(
        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[11px] tabular-nums",
        state === "current" ? "bg-accent font-semibold text-on-accent" : "border border-line-strong text-ink-subtle",
      )}
    >
      {index + 1}
    </span>
  );
}

function Steps({ steps, current, href }: { steps: StepItem[]; current: string; href: (id: string) => string }) {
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
              <Marker index={index} state={active ? "current" : step.note.tone === "done" ? "done" : "todo"} />
              <span className="min-w-0">
                <span className="block text-pretty">{step.title}</span>
                <span className={cx("block text-[13px] font-normal", noteTone[step.note.tone])}>{step.note.text}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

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
        <Steps steps={steps} current={current} href={href} />
      </div>
      <details key={current} className="group rounded-control border border-line-strong bg-surface lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span className="block text-[13px] text-ink-subtle">
              Krok {index + 1} z {steps.length}
            </span>
            <span className="block text-[15px] font-medium text-ink">{active?.title}</span>
            {active && <span className={cx("block text-[13px]", noteTone[active.note.tone])}>{active.note.text}</span>}
          </span>
          <Icon name="chevron-down" className="text-ink-subtle transition-transform duration-150 group-open:rotate-180" />
        </summary>
        <div className="border-t border-line p-1.5">
          <Steps steps={steps} current={current} href={href} />
        </div>
      </details>
    </nav>
  );
}
