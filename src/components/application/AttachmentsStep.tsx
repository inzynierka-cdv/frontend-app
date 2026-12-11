import type { ApplicationDefinition } from "@/lib/schemas/application";
import AttachmentChecklist from "./AttachmentChecklist";
import StepCard from "./StepCard";

export default function AttachmentsStep({
  definition,
  checked,
  onToggle,
  onBack,
  nextLabel,
  onNext,
}: {
  definition: ApplicationDefinition;
  checked: Record<string, boolean>;
  onToggle: (id: string, value: boolean) => void;
  onBack?: () => void;
  nextLabel?: string;
  onNext?: () => void;
}) {
  return (
    <StepCard
      title="Załączniki"
      description={`Zaznacz, co masz już przygotowane. Pliki dodajesz dopiero w systemie ${definition.submission.system}.`}
      onBack={onBack}
      nextLabel={nextLabel}
      onNext={onNext}
    >
      <AttachmentChecklist attachments={definition.attachments} checked={checked} onToggle={onToggle} />
    </StepCard>
  );
}
