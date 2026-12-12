"use client";

import { useEffect } from "react";
import type { ApplicationDefinition, PrefillSource, Section } from "@/lib/schemas/application";
import { criterionSource } from "@/lib/application/criteria";
import ApplicationField from "./ApplicationField";
import StepCard from "./StepCard";

export default function SectionStep({
  section,
  definition,
  answers,
  prefillOf,
  onChange,
  onRestore,
  onBack,
  nextLabel,
  onNext,
}: {
  section: Section;
  definition: ApplicationDefinition;
  answers: Record<string, string>;
  prefillOf: (fieldId: string) => { source: PrefillSource; state: "source" | "changed" } | null;
  onChange: (fieldId: string, value: string) => void;
  onRestore: (fieldId: string) => void;
  onBack?: () => void;
  nextLabel?: string;
  onNext?: () => void;
}) {
  useEffect(() => {
    const target = window.location.hash.slice(1);
    if (!target.startsWith("pole-")) return;
    const control = document.getElementById(target)?.querySelector<HTMLElement>("input, textarea, select");
    control?.focus({ preventScroll: true });
    document.getElementById(target)?.scrollIntoView({ block: "start" });
  }, [section.id]);

  return (
    <StepCard title={section.title} guide={section} onBack={onBack} nextLabel={nextLabel} onNext={onNext}>
      {section.fields.map((field) => {
        const criterion = definition.criteria.find((c) => c.id === field.criterion);
        return (
          <ApplicationField
            key={field.id}
            field={field}
            answers={answers}
            criterion={criterion}
            criterionSource={criterion ? criterionSource(criterion, definition) : null}
            prefill={prefillOf(field.id)}
            onChange={(value) => onChange(field.id, value)}
            onRestore={() => onRestore(field.id)}
          />
        );
      })}
    </StepCard>
  );
}
