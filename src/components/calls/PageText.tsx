"use client";

import { useId, useState } from "react";
import Button from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import { pageBlocks, pageHost, pagePreview } from "./callPage";

// About a screen of text; the rest waits behind the button
export const PREVIEW_CHARS = 1200;

function Blocks({ text }: { text: string }) {
  return (
    <>
      {pageBlocks(text).map((block, index) =>
        block.kind === "list" ? (
          <ul key={index} className="flex list-disc flex-col gap-1 pl-5 marker:text-ink-subtle">
            {block.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className="whitespace-pre-line">
            {block.lines.join("\n")}
          </p>
        ),
      )}
    </>
  );
}

/** The text of the call's own page, fetched from the institution's site by the data pipeline. */
export default function PageText({ text, url }: { text: string | null | undefined; url?: string | null }) {
  const [expanded, setExpanded] = useState(false);
  const bodyId = useId();
  if (!text?.trim()) return null;

  const preview = pagePreview(text, PREVIEW_CHARS);
  const host = pageHost(url);

  return (
    <Card>
      <CardHeader
        title="Opis ze strony naboru"
        description={
          host
            ? `Treść pobrana automatycznie ze strony ${host}. Wiążące są dokumenty naboru.`
            : "Treść pobrana automatycznie ze strony naboru. Wiążące są dokumenty naboru."
        }
        action={
          url && host ? (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-control px-1 py-1 text-sm font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              Otwórz stronę
              <Icon name="external" className="size-3.5" />
              <span className="sr-only">(otwiera się w nowej karcie)</span>
            </a>
          ) : undefined
        }
      />
      <div className="px-4 pt-4 pb-6 sm:px-6">
        <div
          id={bodyId}
          className="flex max-w-[75ch] flex-col gap-3 text-[15px] leading-relaxed break-words text-ink-muted"
        >
          <Blocks text={expanded ? text : preview.text} />
        </div>
        {preview.truncated && (
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            aria-expanded={expanded}
            aria-controls={bodyId}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Zwiń opis" : "Pokaż cały opis"}
            <Icon name="chevron-down" className={expanded ? "size-3.5 rotate-180" : "size-3.5"} />
          </Button>
        )}
      </div>
    </Card>
  );
}
