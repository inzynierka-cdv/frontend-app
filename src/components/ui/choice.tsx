import { useId, type ComponentProps, type ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { cx } from "./cx";
import Icon from "./Icon";
import { useWhy, WhyButton, WhyPanel } from "@/components/form/WhyWeAsk";

const boxClasses = cx(
  "peer grid size-[18px] shrink-0 cursor-pointer appearance-none place-content-center rounded-[5px] border border-line-strong bg-surface",
  "transition-colors duration-150 ease-out",
  "checked:border-accent checked:bg-accent",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
);

function Box(props: ComponentProps<"input">) {
  return (
    <span className="relative grid shrink-0 place-items-center">
      <input type="checkbox" className={boxClasses} {...props} />
      <Icon
        name="check"
        className="pointer-events-none absolute size-3.5 text-on-accent opacity-0 peer-checked:opacity-100"
      />
    </span>
  );
}

type CheckboxProps = ComponentProps<"input"> &
  ({ label: ReactNode; why?: undefined } | { label: string; why: ReactNode });

export function Checkbox({ label, why, className, ...props }: CheckboxProps) {
  if (why && typeof label === "string") {
    return <CheckboxWithWhy label={label} why={why} className={className} {...props} />;
  }
  return (
    <label className={cx("flex cursor-pointer items-start gap-3 text-[15px] text-ink", className)}>
      <span className="pt-0.5">
        <Box {...props} />
      </span>
      <span className="min-w-0">{label}</span>
    </label>
  );
}

function CheckboxWithWhy({
  label,
  why,
  className,
  id,
  ...props
}: ComponentProps<"input"> & { label: string; why: ReactNode }) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const whyState = useWhy();

  return (
    <div className={className}>
      <div className="flex items-start gap-3 text-[15px] text-ink">
        <span className="pt-0.5">
          <Box id={inputId} {...props} />
        </span>
        <span className="min-w-0">
          <label htmlFor={inputId} className="cursor-pointer">
            {label}
          </label>
          <WhyButton
            subject={label}
            open={whyState.open}
            panelId={whyState.panelId}
            onToggle={whyState.toggle}
          />
        </span>
      </div>
      <div className="mt-2 ml-[30px]" hidden={!whyState.open}>
        <WhyPanel id={whyState.panelId} open={whyState.open}>
          {why}
        </WhyPanel>
      </div>
    </div>
  );
}

export function ChoiceChip({ label, className, ...props }: ComponentProps<"input"> & { label: ReactNode }) {
  return (
    <label
      className={cx(
        "flex min-h-11 cursor-pointer items-center gap-3 rounded-control border border-line bg-surface px-3 py-2 text-[15px] text-ink",
        "transition-colors duration-150 ease-out hover:border-line-strong",
        "has-[:checked]:border-accent/50 has-[:checked]:bg-accent-soft",
        className,
      )}
    >
      <Box {...props} />
      <span className="min-w-0">{label}</span>
    </label>
  );
}

export function SegmentedRadio({
  options,
  inputProps,
  describedBy,
}: {
  options: { value: string; label: string }[];
  inputProps: UseFormRegisterReturn;
  describedBy?: string;
}) {
  return (
    <div className="inline-flex w-full rounded-control border border-line bg-surface-muted p-1 sm:w-auto">
      {options.map((option) => (
        <label key={option.value} className="relative flex-1 sm:flex-none">
          <input
            type="radio"
            value={option.value}
            aria-describedby={describedBy}
            className="peer sr-only"
            {...inputProps}
          />
          <span
            className={cx(
              "flex h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-[6px] px-4 text-sm font-medium text-ink-muted",
              "transition-[background-color,color,box-shadow] duration-150 ease-out",
              "hover:text-ink",
              "peer-checked:bg-surface peer-checked:text-ink peer-checked:shadow-card peer-checked:ring-1 peer-checked:ring-line",
              "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-accent",
            )}
          >
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}
