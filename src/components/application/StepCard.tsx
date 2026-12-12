import type { ReactNode } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { Card } from "@/components/ui/Card";
import type { GuideContent, GuideKind } from "@/lib/application/guide";
import StepHeader from "./StepHeader";

export default function StepCard({
  title,
  guide,
  kind = "section",
  children,
  backLabel,
  onBack,
  nextLabel,
  onNext,
}: {
  title: string;
  guide?: GuideContent;
  kind?: GuideKind;
  children: ReactNode;
  backLabel?: string;
  onBack?: () => void;
  nextLabel?: string;
  onNext?: () => void;
}) {
  return (
    <Card>
      <StepHeader title={title} guide={guide} kind={kind} />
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
