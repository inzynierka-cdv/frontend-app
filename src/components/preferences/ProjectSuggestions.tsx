"use client";

import { useMutation } from "@tanstack/react-query";
import { api } from "@/api";
import { ApiError } from "@/api/http";
import type { ProjectSuggestion } from "@/api/clients/preferences";
import { costTypeLabels, rdScopeLabels, specialisationLabels, themeLabels } from "@/lib/labels";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

// The backend reads descriptions of 30 to 2000 characters
export const MIN_DESCRIPTION = 30;

export function suggestErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 503) {
    return "Podpowiedzi z opisu są teraz niedostępne. Wypełnij pola samodzielnie.";
  }
  return "Nie udało się przygotować podpowiedzi. Spróbuj ponownie za chwilę.";
}

/** Whether the suggestion adds anything at all */
export function isEmptySuggestion(s: ProjectSuggestion): boolean {
  return !s.themes.length && !s.costTypes.length && !s.specialisations.length && !s.rdScope;
}

function Group({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-[13px] text-ink-muted">{title}</p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <Badge key={item} tone="accent">
            {item}
          </Badge>
        ))}
      </div>
    </div>
  );
}

/**
 * "Podpowiedz z opisu": AI reads the project's description and suggests the form's answers. Nothing changes until
 * the user accepts them; the form then saves only what they keep.
 */
export default function ProjectSuggestions({
  description,
  onAccept,
}: {
  description: string;
  onAccept: (suggestion: ProjectSuggestion) => void;
}) {
  const suggest = useMutation({ mutationFn: (text: string) => api.preferences.suggest(text) });
  const tooShort = description.trim().length < MIN_DESCRIPTION;
  const suggestion = suggest.data;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={tooShort || suggest.isPending}
          onClick={() => suggest.mutate(description)}
        >
          {suggest.isPending ? "Czytam opis…" : "Podpowiedz z opisu"}
        </Button>
        <span className="text-[13px] text-ink-subtle">
          {tooShort
            ? `AI podpowie obszary, wydatki i specjalizacje, gdy opis będzie miał co najmniej ${MIN_DESCRIPTION} znaków.`
            : "AI zaproponuje obszary, wydatki i specjalizacje. Ty decydujesz, co dodać."}
        </span>
      </div>

      {suggest.isError && <Alert tone="warning">{suggestErrorMessage(suggest.error)}</Alert>}

      {suggestion && isEmptySuggestion(suggestion) && (
        <Alert tone="info">AI nie znalazła w opisie nic do podpowiedzenia. Dopisz, co kupisz i czego dotyczy projekt.</Alert>
      )}

      {suggestion && !isEmptySuggestion(suggestion) && (
        <div data-testid="project-suggestions" className="flex flex-col gap-3 rounded-control bg-surface-muted p-4">
          <p className="text-sm font-medium text-ink">Podpowiedzi AI z opisu projektu</p>
          <Group title="Obszary projektu" items={suggestion.themes.map((t) => themeLabels[t] ?? t)} />
          <Group title="Rodzaje wydatków" items={suggestion.costTypes.map((c) => costTypeLabels[c] ?? c)} />
          <Group
            title="Krajowe inteligentne specjalizacje"
            items={suggestion.specialisations.map((s) => `${s}: ${specialisationLabels[s] ?? s}`)}
          />
          <Group title="Prace B+R" items={suggestion.rdScope ? [rdScopeLabels[suggestion.rdScope]] : []} />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onAccept(suggestion);
                suggest.reset();
              }}
            >
              Dodaj do formularza
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => suggest.reset()}>
              Odrzuć
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
