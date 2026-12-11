import Button, { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import type { ApplicationDefinition, ApplicationDraft } from "@/lib/schemas/application";
import { formatDeadlineDate } from "@/lib/application/deadline";
import { isGeneric, submissionFor } from "@/lib/application/match";
import ExportButton from "./ExportButton";

export default function SubmitScreen({
  definition,
  draft,
  onEdit,
}: {
  definition: ApplicationDefinition;
  draft: ApplicationDraft;
  onEdit: () => void;
}) {
  const { system, url } = submissionFor(definition, draft.call);
  const generic = isGeneric(definition);
  const ready = definition.attachments.filter((a) => draft.attachments[a.id]).length;
  const steps = [
    `Otwórz ${system} i zaloguj się.`,
    "Przenieś treść odpowiedzi – pomoże w tym wersja do druku z eksportu szkicu.",
    definition.attachments.length
      ? `Dołącz załączniki: przygotowane ${ready} z ${definition.attachments.length}.`
      : "Ten nabór nie wymaga załączników na tym etapie.",
    draft.call.deadline
      ? `Wyślij wniosek przed ${formatDeadlineDate(draft.call.deadline)}.`
      : "Wyślij wniosek przed terminem z ogłoszenia naboru.",
  ];

  return (
    <Card>
      <div className="px-5 pt-6 sm:px-7">
        <span className="grid size-10 place-items-center rounded-full bg-success-soft text-success">
          <Icon name="check" className="size-5" />
        </span>
        <h2 className="mt-4 font-serif text-2xl font-medium tracking-tight text-balance text-ink">Gotowe do przeniesienia</h2>
        <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-pretty text-ink-muted">
          Wniosek składasz przez {system}. Grantoo nic nie wysyła.
        </p>
      </div>
      <ol className="flex flex-col gap-4 px-5 py-6 sm:px-7">
        {steps.map((text, index) => (
          <li key={text} className="flex gap-3 text-[15px] leading-relaxed text-ink">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line-strong text-[13px] text-ink-muted tabular-nums">
              {index + 1}
            </span>
            <span className="min-w-0 text-pretty">{text}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-3 rounded-b-card border-t border-line bg-surface-muted px-5 py-4 sm:flex-row-reverse sm:items-center sm:justify-between sm:px-7 sm:py-3">
        <ButtonLink
          href={url}
          target="_blank"
          rel="noreferrer"
          className="h-12 w-full font-bold! tracking-tight sm:h-11 sm:w-auto sm:px-5"
        >
          {generic ? "Otwórz stronę naboru" : `Otwórz ${system}`}
          <Icon name="external" />
        </ButtonLink>
        <div className="grid grid-cols-2 items-start gap-3 sm:flex sm:items-center">
          <Button variant="secondary" onClick={onEdit} className="w-full sm:w-auto">
            Wróć do edycji
          </Button>
          <ExportButton definition={definition} draft={draft} block />
        </div>
      </div>
    </Card>
  );
}
