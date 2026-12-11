"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import type { ApplicationDefinition, ApplicationDraft } from "@/lib/schemas/application";
import { draftToHtml } from "@/lib/application/export";

export default function ExportButton({ definition, draft }: { definition: ApplicationDefinition; draft: ApplicationDraft }) {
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
    <div className="flex flex-col items-start gap-1.5 sm:items-end">
      <Button variant="secondary" onClick={open}>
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
