"use client";

import { useId } from "react";
import { cx } from "@/components/ui/cx";

export default function Mark({ className }: { className?: string }) {
  const id = `mark-${useId().replace(/:/g, "")}`;

  return (
    <svg viewBox="0 0 32 32" className={cx("size-7 shrink-0", className)} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-clip`}>
          <circle cx="16" cy="16" r="11" />
        </clipPath>
        <mask id={id}>
          <rect width="32" height="32" fill="black" />
          <circle cx="16" cy="16" r="11" fill="white" />
          <circle cx="16" cy="16" r="6.5" fill="black" />
          <path d="M15.2 4h13V13.5H15.2Z" fill="black" />
          <path d="M14.6 13.2H28v4.5H14.6Z" fill="white" />
        </mask>
      </defs>
      <rect width="32" height="32" fill="currentColor" mask={`url(#${id})`} clipPath={`url(#${id}-clip)`} />
    </svg>
  );
}
