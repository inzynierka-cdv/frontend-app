import type { ComponentProps } from "react";
import { cx } from "./cx";
import Icon from "./Icon";

export const controlClasses = cx(
  "w-full min-w-0 rounded-control border border-line-strong bg-surface text-base text-ink sm:text-[15px]",
  "placeholder:text-ink-subtle",
  "transition-[border-color,box-shadow] duration-150 ease-out",
  "hover:border-ink-subtle",
  "focus-visible:border-accent focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent/20",
  "aria-[invalid=true]:border-danger aria-[invalid=true]:focus-visible:ring-danger/20",
  "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle",
);

export function Input({ className, suffix, ...props }: ComponentProps<"input"> & { suffix?: string }) {
  const input = (
    <input className={cx(controlClasses, "h-10 px-3 tabular-nums", suffix && "pr-12", className)} {...props} />
  );
  if (!suffix) return input;
  return (
    <div className="relative min-w-0">
      {input}
      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-ink-subtle">
        {suffix}
      </span>
    </div>
  );
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cx(controlClasses, "min-h-24 resize-y px-3 py-2.5 leading-relaxed", className)}
      {...props}
    />
  );
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative min-w-0">
      <select
        className={cx(controlClasses, "h-10 cursor-pointer appearance-none pr-9 pl-3", className)}
        {...props}
      />
      <Icon
        name="chevron-down"
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-subtle"
      />
    </div>
  );
}
