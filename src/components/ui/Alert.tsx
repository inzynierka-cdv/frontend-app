import type { ReactNode } from "react";
import { cx } from "./cx";
import Icon, { type IconName } from "./Icon";

type Tone = "info" | "success" | "warning" | "danger";

const tones: Record<Tone, { box: string; icon: IconName }> = {
  info: { box: "bg-accent-soft text-ink ring-accent/20 [&_svg]:text-accent", icon: "info" },
  success: { box: "bg-success-soft text-ink ring-success/20 [&_svg]:text-success", icon: "check" },
  warning: { box: "bg-warning-soft text-ink ring-warning/25 [&_svg]:text-warning", icon: "alert" },
  danger: { box: "bg-danger-soft text-ink ring-danger/20 [&_svg]:text-danger", icon: "alert" },
};

export default function Alert({
  tone,
  title,
  children,
  action,
  className,
}: {
  tone: Tone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cx("flex gap-3 rounded-control px-4 py-3 text-sm ring-1 ring-inset", tones[tone].box, className)}
    >
      <Icon name={tones[tone].icon} className="mt-0.5 size-[18px]" />
      <div className="min-w-0 flex-1 leading-relaxed break-words">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cx(Boolean(title) && "mt-0.5", "text-ink-muted")}>{children}</div>}
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}
