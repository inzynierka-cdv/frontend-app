import type { ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import Tooltip from "@/components/ui/Tooltip";
import { cx } from "@/components/ui/cx";

export const WHY_DELAY_MS = 1000;

export default function WhyWeAsk({
  subject,
  children,
  className,
}: {
  subject: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cx("inline-flex shrink-0 align-middle", className)}>
      <Tooltip content={children} delay={WHY_DELAY_MS}>
        <button
          type="button"
          className={cx(
            "group/why relative -my-3 -mr-3.5 inline-grid shrink-0 cursor-help py-2.5 pr-3.5 pl-1.5",
            "focus-visible:outline-none!",
          )}
        >
          <span
            data-tooltip-anchor
            className={cx(
              "grid size-6 place-items-center rounded-full text-ink-subtle transition-colors duration-150 ease-out",
              "group-hover/why:bg-surface-muted group-hover/why:text-ink",
              "group-focus-visible/why:bg-surface-muted group-focus-visible/why:text-ink",
              "group-focus-visible/why:outline-2 group-focus-visible/why:outline-offset-2 group-focus-visible/why:outline-accent",
            )}
          >
            <Icon name="info" />
          </span>
          <span className="sr-only">Dlaczego pytamy: {subject}</span>
        </button>
      </Tooltip>
    </span>
  );
}
