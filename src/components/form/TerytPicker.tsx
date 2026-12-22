"use client";

import { useEffect, useId, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import type { TerytUnit } from "@/api/clients/dictionaries";
import { Input } from "@/components/ui/controls";
import Button from "@/components/ui/Button";

const MIN_QUERY = 2;
const DEBOUNCE_MS = 250;

/** "Kraków – gmina miejska, pow. Kraków, małopolskie" */
export function terytLabel(unit: Pick<TerytUnit, "name" | "kindName" | "county" | "voivodeship">): string {
  const where = [unit.county && `pow. ${unit.county}`, unit.voivodeship].filter(Boolean).join(", ");
  return [unit.name, [unit.kindName, where].filter(Boolean).join(", ")].filter(Boolean).join(" – ");
}

/** The name of a saved TERYT code, e.g. in a summary; the bare code until (or unless) the register answers. */
export function TerytName({ code, empty = "—" }: { code: string | undefined; empty?: string }) {
  const unit = useQuery({
    queryKey: queryKeys.dictionaries.terytUnit(code ?? ""),
    queryFn: () => api.dictionaries.terytUnit(code ?? ""),
    enabled: Boolean(code),
    staleTime: Infinity,
  });
  if (!code) return <>{empty}</>;
  return <>{unit.data ? terytLabel(unit.data) : `kod TERYT ${code}`}</>;
}

function useDebounced(value: string): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value]);
  return debounced;
}

type Props = {
  value: string;
  onChange: (code: string) => void;
  // Shown while nothing is chosen, e.g. what an empty answer stands for
  emptyLabel: string;
  placeholder?: string;
  // Set by Field
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

/** Search for a municipality by name in the TERYT register; the value is its 7-digit TERC code. */
export default function TerytPicker({ value, onChange, emptyLabel, placeholder = "Wpisz nazwę gminy", ...input }: Props) {
  const listId = useId();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const q = useDebounced(text.trim());

  const results = useQuery({
    queryKey: queryKeys.dictionaries.teryt(q),
    queryFn: ({ signal }) => api.dictionaries.teryt(q, signal),
    enabled: q.length >= MIN_QUERY,
    staleTime: 5 * 60_000,
  });
  const chosen = useQuery({
    queryKey: queryKeys.dictionaries.terytUnit(value),
    queryFn: () => api.dictionaries.terytUnit(value),
    enabled: value !== "",
    staleTime: Infinity,
  });

  function choose(unit: TerytUnit) {
    queryClient.setQueryData(queryKeys.dictionaries.terytUnit(unit.code), unit);
    onChange(unit.code);
    setText("");
  }

  const open = text.trim().length >= MIN_QUERY;
  let chosenLabel = emptyLabel;
  if (value) chosenLabel = chosen.data ? terytLabel(chosen.data) : chosen.isPending ? "…" : `kod TERYT ${value}`;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="text-ink-muted">Wybrano:</span>
        <span data-testid="teryt-chosen" className="font-medium text-ink">
          {chosenLabel}
        </span>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            Usuń
          </Button>
        )}
      </div>
      <Input
        {...input}
        type="search"
        autoComplete="off"
        placeholder={placeholder}
        value={text}
        aria-controls={open ? listId : undefined}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          // Enter picks the first match instead of submitting the form
          if (e.key === "Enter") {
            e.preventDefault();
            if (results.data?.[0]) choose(results.data[0]);
          }
        }}
      />
      {open && (
        <div id={listId} aria-live="polite" className="rounded-control border border-line bg-surface">
          {results.isError && <p className="px-3 py-2 text-sm text-danger">Nie udało się wczytać listy gmin.</p>}
          {results.isFetching && !results.data && <p className="px-3 py-2 text-sm text-ink-subtle">Szukam…</p>}
          {results.data?.length === 0 && (
            <p className="px-3 py-2 text-sm text-ink-subtle">
              Nie znaleziono gminy zaczynającej się od „{q}”. Wpisz początek nazwy, np. Kraków – możesz pominąć
              polskie znaki.
            </p>
          )}
          {results.data && results.data.length > 0 && (
            <>
              <p className="border-b border-line-soft px-3 py-2 text-[13px] text-ink-muted">
                Kliknij gminę na liście, aby ją wybrać (Enter wybiera pierwszą). Samo wpisanie nazwy jej nie zapisuje.
              </p>
              <ul className="max-h-64 overflow-auto py-1">
                {results.data.map((unit) => (
                  <li key={unit.code}>
                    <button
                      type="button"
                      onClick={() => choose(unit)}
                      className="w-full px-3 py-2 text-left text-sm text-ink hover:bg-surface-muted focus-visible:bg-surface-muted focus-visible:outline-none"
                    >
                      {terytLabel(unit)}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
