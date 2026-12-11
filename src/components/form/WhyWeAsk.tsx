"use client";

import { useId, useState, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";

export function whyAttributes(open: boolean, panelId: string) {
  return {
    button: { "aria-expanded": open, "aria-controls": panelId },
    panel: { id: panelId, hidden: !open },
  };
}

export function useWhy() {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  return { open, panelId, toggle: () => setOpen((value) => !value) };
}

export function WhyButton({
  subject,
  open,
  panelId,
  onToggle,
  className,
}: {
  subject: string;
  open: boolean;
  panelId: string;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      {...whyAttributes(open, panelId).button}
      onClick={onToggle}
      className={cx(
        "group/why relative -my-3 -mr-3.5 inline-grid shrink-0 cursor-pointer py-2.5 pr-3.5 pl-1.5 align-middle",
        "focus-visible:outline-none!",
        className,
      )}
    >
      <span
        className={cx(
          "grid size-6 place-items-center rounded-full text-ink-subtle transition-colors duration-150 ease-out",
          "group-hover/why:bg-surface-muted group-hover/why:text-ink",
          "group-aria-expanded/why:bg-surface-muted group-aria-expanded/why:text-ink",
          "group-focus-visible/why:outline-2 group-focus-visible/why:outline-offset-2 group-focus-visible/why:outline-accent",
        )}
      >
        <Icon name="info" />
      </span>
      <span className="sr-only">Dlaczego pytamy: {subject}</span>
    </button>
  );
}

export function WhyPanel({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  return (
    <p
      {...whyAttributes(open, id).panel}
      className="rounded-control bg-surface-muted px-3 py-2 text-[13px] leading-snug text-ink-muted"
    >
      {children}
    </p>
  );
}
