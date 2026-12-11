import { cloneElement, useId, type ReactElement, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import { useWhy, WhyButton, WhyPanel } from "./WhyWeAsk";

type ControlProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="flex items-start gap-1.5 text-sm text-danger">
      <Icon name="alert" className="mt-0.5 size-3.5" />
      <span className="min-w-0 break-words">{children}</span>
    </p>
  );
}

export function describedBy(id: string, hint: unknown, error: unknown): string | undefined {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

export default function Field({
  label,
  hint,
  why,
  note,
  error,
  className,
  children,
}: {
  label: string;
  hint?: ReactNode;
  why?: ReactNode;
  note?: ReactNode;
  error?: string;
  className?: string;
  children: ReactElement<ControlProps>;
}) {
  const id = useId();
  const whyState = useWhy();
  const labelElement = (
    <label htmlFor={id} className="text-sm font-medium text-ink">
      {label}
    </label>
  );

  return (
    <div className={cx("flex min-w-0 flex-col gap-1.5", className)}>
      {why ? (
        <div className="flex items-center">
          {labelElement}
          <WhyButton
            subject={label}
            open={whyState.open}
            panelId={whyState.panelId}
            onToggle={whyState.toggle}
          />
        </div>
      ) : (
        labelElement
      )}
      {hint && (
        <p id={`${id}-hint`} className="-mt-0.5 text-[13px] leading-snug text-ink-muted">
          {hint}
        </p>
      )}
      {why && (
        <WhyPanel id={whyState.panelId} open={whyState.open}>
          {why}
        </WhyPanel>
      )}
      {cloneElement(children, {
        id,
        "aria-describedby": describedBy(id, hint, error),
        "aria-invalid": error ? true : undefined,
      })}
      {note && <p className="text-[13px] leading-snug text-ink-subtle tabular-nums">{note}</p>}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

export function FieldSet({
  legend,
  hint,
  error,
  children,
}: {
  legend: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  const id = useId();

  return (
    <div className="min-w-0">
      <fieldset aria-describedby={describedBy(id, hint, error)} className="min-w-0">
        <legend className="text-sm font-medium text-ink">{legend}</legend>
        {hint && (
          <p id={`${id}-hint`} className="mt-1 text-[13px] leading-snug text-ink-muted">
            {hint}
          </p>
        )}
        <div className="mt-2.5 flex flex-col gap-2">
          {children}
          {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
        </div>
      </fieldset>
    </div>
  );
}
