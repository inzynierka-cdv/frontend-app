import type { ReactNode } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { Card } from "@/components/ui/Card";

export default function StepCard({
  title,
  description,
  children,
  backLabel,
  onBack,
  nextLabel,
  onNext,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  backLabel?: string;
  onBack?: () => void;
  nextLabel?: string;
  onNext?: () => void;
}) {
  return (
    <Card>
      <div className="px-5 pt-6 sm:px-7">
        <h2 className="font-serif text-2xl font-medium tracking-tight text-balance text-ink">{title}</h2>
        {description && <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-pretty text-ink-muted">{description}</p>}
      </div>
      <div className="flex flex-col gap-7 px-5 py-6 sm:px-7">{children}</div>
      {(onBack || onNext) && (
        <div className="flex flex-col-reverse gap-3 rounded-b-card border-t border-line bg-surface-muted px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-3">
          {onBack ? (
            <Button variant="secondary" onClick={onBack}>
              {backLabel ?? "Wstecz"}
            </Button>
          ) : (
            <span className="hidden sm:block" />
          )}
          {onNext && (
            <Button
              onClick={onNext}
              className="h-12 w-full font-bold! tracking-tight whitespace-normal sm:h-11 sm:w-auto sm:max-w-[60%] sm:px-5"
            >
              <span className="min-w-0 text-balance">{nextLabel}</span>
              <Icon name="arrow-right" />
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
