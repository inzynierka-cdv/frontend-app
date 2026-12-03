import type { ReactNode } from "react";
import Icon, { type IconName } from "./Icon";

export default function EmptyState({
  icon = "info",
  title,
  description,
  action,
}: {
  icon?: IconName;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-line-strong px-6 py-12 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-surface-muted text-ink-muted">
        <Icon name={icon} className="size-5" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-ink">{title}</h2>
      {description && (
        <p className="mt-1.5 max-w-[42ch] text-sm leading-relaxed text-pretty text-ink-muted">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
