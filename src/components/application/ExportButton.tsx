"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import type { ApplicationDefinition, ApplicationDraft } from "@/lib/schemas/application";
import { draftToHtml } from "@/lib/application/export";

export default function ExportButton({
  definition,
  draft,
  block = false,
  primary = false,
}: {
  definition: ApplicationDefinition;
  draft: ApplicationDraft;
  block?: boolean;
  primary?: boolean;
}) {
  const [blocked, setBlocked] = useState(false);

  const open = () => {
    const win = window.open("", "_blank");
    if (!win) {
      setBlocked(true);
      return;
    }
    setBlocked(false);
    win.document.open();
    win.document.write(draftToHtml(definition, draft, new Date()));
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className={cx("flex flex-col gap-1.5 sm:items-end", block ? "w-full sm:w-auto" : "items-start")}>
      <Button
        variant={primary ? "primary" : "secondary"}
        onClick={open}
        className={cx(block && "w-full sm:w-auto", primary && "font-bold!")}
      >
        Eksport szkicu
      </Button>
      {blocked && (
        <p role="alert" className="max-w-[32ch] text-[13px] text-danger">
          Przeglądarka zablokowała nowe okno – zezwól na wyskakujące okna.
        </p>
      )}
    </div>
  );
}
