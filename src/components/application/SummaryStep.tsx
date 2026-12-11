"use client";

import { useRef } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import type { ApplicationDefinition, ApplicationDraft } from "@/lib/schemas/application";
import { missingFields } from "@/lib/application/progress";
import AttachmentsToPrepare from "./AttachmentsToPrepare";
import ExportButton from "./ExportButton";
import StepCard from "./StepCard";

const EMPTY = "Uzupełnij to pole";

function SummaryBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}

export default function SummaryStep({
  definition,
  draft,
  href,
  onBack,
  onSubmit,
}: {
  definition: ApplicationDefinition;
  draft: ApplicationDraft;
  href: (step: string, fieldId?: string) => string;
  onBack?: () => void;
  onSubmit: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const missing = missingFields(definition, draft.answers);
  const sectionTitle = (id: string) => definition.sections.find((s) => s.id === id)?.title ?? "";
  const groups = definition.sections
    .map((section) => [section.id, missing.filter((item) => item.sectionId === section.id)] as const)
    .filter(([, items]) => items.length > 0);

  const submit = () => {
    if (missing.length === 0) {
      onSubmit();
      return;
    }
    heading.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    heading.current?.focus({ preventScroll: true });
  };

  return (
    <StepCard
      title="Podsumowanie"
      description={`Sprawdź braki${definition.attachments.length ? " i załączniki" : ""}. Ten ekran nic nie wysyła.`}
      onBack={onBack}
      nextLabel="Przejdź do złożenia"
      onNext={submit}
    >
      {missing.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h3
            ref={heading}
            tabIndex={-1}
            className="scroll-mt-6 text-[15px] font-semibold text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Uzupełnij przed złożeniem ({missing.length})
          </h3>
          <div className="flex flex-col gap-4">
            {groups.map(([sectionId, items]) => (
              <div key={sectionId} className="flex flex-col gap-1.5">
                <h4 className="text-[13px] font-medium text-ink-muted">{sectionTitle(sectionId)}</h4>
                <ul className="flex flex-col divide-y divide-line-soft rounded-control border border-line">
                  {items.map(({ field, message }) => (
                    <li key={field.id}>
                      <Link
                        href={href(sectionId, field.id)}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors duration-150 ease-out hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                      >
                        <span className="min-w-0">
                          <span className="block font-medium text-pretty text-ink">{field.label}</span>
                          {message !== EMPTY && <span className="block text-[13px] text-danger">{message}</span>}
                        </span>
                        <Icon name="arrow-right" className="shrink-0 text-ink-subtle" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <p className="flex items-center gap-2 text-sm font-medium text-ink">
          <Icon name="check-circle" className="size-[18px] text-success" />
          Wszystkie wymagane pola są uzupełnione.
        </p>
      )}

      {definition.attachments.length > 0 && (
        <SummaryBlock title="Do przygotowania">
          <AttachmentsToPrepare attachments={definition.attachments} system={definition.submission.system} />
        </SummaryBlock>
      )}

      {definition.criteriaNote && (
        <SummaryBlock title="Co ocenia komisja">
          <p className="max-w-[70ch] text-sm leading-relaxed text-pretty text-ink-muted">{definition.criteriaNote}</p>
        </SummaryBlock>
      )}

      <SummaryBlock title="Wersja do druku">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[52ch] text-sm leading-relaxed text-pretty text-ink-muted">
            Cała treść wniosku w jednym dokumencie – do przeczytania, zapisania jako PDF albo przeniesienia do systemu instytucji.
          </p>
          <ExportButton definition={definition} draft={draft} />
        </div>
      </SummaryBlock>
    </StepCard>
  );
}
