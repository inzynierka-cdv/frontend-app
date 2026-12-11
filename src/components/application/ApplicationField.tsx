"use client";

import { useId, useState, type ChangeEvent } from "react";
import { FieldError } from "@/components/form/Field";
import Icon from "@/components/ui/Icon";
import { Input, Select, Textarea } from "@/components/ui/controls";
import { cx } from "@/components/ui/cx";
import type { ApplicationField as Field, Criterion, PrefillSource } from "@/lib/schemas/application";
import { limitLabel, measure } from "@/lib/application/count";
import { fieldError } from "@/lib/application/validate";
import { CriterionPanel, CriterionToggle, useCriterionHint } from "./CriterionHint";
import PrefillBadge from "./PrefillBadge";

const yesNo = [
  { value: "YES", label: "Tak" },
  { value: "NO", label: "Nie" },
];

export default function ApplicationField({
  field,
  answers,
  criterion,
  prefill,
  onChange,
  onRestore,
}: {
  field: Field;
  answers: Record<string, string>;
  criterion?: Criterion;
  prefill: { source: PrefillSource; state: "source" | "changed" } | null;
  onChange: (value: string) => void;
  onRestore: () => void;
}) {
  const id = useId();
  const hint = useCriterionHint();
  const [touched, setTouched] = useState(false);
  const value = answers[field.id] ?? "";
  const error = fieldError(field, answers);
  const visibleError = error && (error !== "Uzupełnij to pole" || touched) ? error : null;
  const m = field.limit ? measure(value, field.limit) : null;
  const describedBy = [field.help && `${id}-hint`, m && `${id}-count`, visibleError && `${id}-error`].filter(Boolean).join(" ") || undefined;

  if (field.type === "document") {
    return (
      <div id={`pole-${field.id}`} data-testid={`field-${field.id}`} className="flex min-w-0 scroll-mt-6 flex-col gap-1.5">
        <p className="text-sm font-medium text-ink">{field.label}</p>
        <div className="flex items-start gap-3 rounded-control border border-dashed border-line-strong px-4 py-3 text-sm leading-relaxed text-ink-muted">
          <Icon name="info" className="mt-0.5 size-[18px]" />
          <p>
            Osobny dokument{field.pages ? `, maks. ${field.pages} stron` : ""}.{field.help ? ` ${field.help}.` : ""} Dodaj go w
            systemie instytucji – jest na liście załączników.
          </p>
        </div>
      </div>
    );
  }

  const common = {
    id,
    value,
    "aria-describedby": describedBy,
    "aria-invalid": visibleError ? true : undefined,
    onBlur: () => setTouched(true),
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => onChange(event.target.value),
  };

  const control =
    field.type === "textarea" ? (
      <Textarea {...common} rows={field.limit && field.limit.max <= 500 ? 3 : 6} />
    ) : field.type === "select" || field.type === "yesno" ? (
      <Select {...common}>
        <option value="">Wybierz…</option>
        {(field.type === "yesno" ? yesNo : (field.options ?? [])).map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    ) : (
      <Input
        {...common}
        type={field.type === "date" ? "date" : "text"}
        inputMode={field.type === "number" ? "decimal" : undefined}
        suffix={field.unit}
      />
    );

  return (
    <div id={`pole-${field.id}`} data-testid={`field-${field.id}`} className="flex min-w-0 scroll-mt-6 flex-col gap-1.5">
      <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:justify-between sm:gap-3">
        <label htmlFor={id} className="min-w-0 pt-0.5 text-sm font-medium text-pretty text-ink">
          {field.label}
          {field.required && <span className="font-normal whitespace-nowrap text-ink-subtle"> · wymagane</span>}
        </label>
        {prefill && <PrefillBadge source={prefill.source} state={prefill.state} onRestore={onRestore} />}
      </div>
      {field.help && (
        <p id={`${id}-hint`} className="-mt-0.5 text-[13px] leading-snug text-ink-muted">
          {field.help}
        </p>
      )}
      {control}
      {(criterion || m) && (
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          {criterion ? <CriterionToggle id={hint.id} open={hint.open} onToggle={hint.toggle} /> : <span />}
          {m && (
            <p
              id={`${id}-count`}
              className={cx("text-[13px] tabular-nums", m.over || m.under ? "font-medium text-danger" : "text-ink-subtle")}
            >
              {limitLabel(m)}
            </p>
          )}
        </div>
      )}
      {criterion && hint.open && <CriterionPanel id={hint.id} criterion={criterion} />}
      {visibleError && <FieldError id={`${id}-error`}>{visibleError}</FieldError>}
    </div>
  );
}
