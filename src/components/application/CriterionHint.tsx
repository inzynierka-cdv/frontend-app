"use client";

import { useId, useState } from "react";
import Icon from "@/components/ui/Icon";
import type { Criterion } from "@/lib/schemas/application";

export function useCriterionHint() {
  const id = useId();
  const [open, setOpen] = useState(false);
  return { id, open, toggle: () => setOpen((value) => !value) };
}

export function CriterionToggle({ id, open, onToggle }: { id: string; open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={id}
      onClick={onToggle}
      className="inline-flex items-center gap-1.5 rounded-control text-[13px] font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Icon name="info" className="size-3.5" />
      Co ocenia komisja
    </button>
  );
}

export function CriterionPanel({ id, criterion }: { id: string; criterion: Criterion }) {
  return (
    <div id={id} className="rounded-control bg-surface-muted px-4 py-3 text-sm leading-relaxed text-ink-muted">
      <p className="font-medium text-ink">
        {criterion.name} <span className="font-normal text-ink-muted">· {criterion.scoring}</span>
      </p>
      <p className="mt-1 max-w-[70ch] text-pretty">{criterion.description}</p>
      {criterion.caveat && <p className="mt-2 text-[13px] text-ink-subtle">{criterion.caveat}</p>}
    </div>
  );
}
