import Icon from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";

export default function StepMarker({ index, state }: { index: number; state: "done" | "current" | "todo" }) {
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
