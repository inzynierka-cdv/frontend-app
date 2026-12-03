"use client";

import { useState } from "react";

const visible = 6;

const toggle =
  "ml-1.5 inline-flex h-5 items-center rounded-full bg-surface-muted px-2 align-baseline text-[13px] leading-none font-medium text-ink-muted ring-1 ring-line ring-inset transition-colors duration-150 ease-out hover:bg-active hover:text-ink";

export default function PkdList({ codes }: { codes: string[] | null }) {
  const [expanded, setExpanded] = useState(false);

  if (!codes) return "wszystkie";
  if (codes.length <= visible) return codes.join(", ");

  const hidden = codes.length - visible;

  return (
    <>
      {expanded ? codes.join(", ") : codes.slice(0, visible).join(", ")}
      <button type="button" className={toggle} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? (
          <>
            Zwiń<span className="sr-only"> listę kodów PKD</span>
          </>
        ) : (
          <>
            <span className="sr-only">Pokaż wszystkie kody PKD: </span>+{hidden}
          </>
        )}
      </button>
    </>
  );
}
