"use client";

import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import AiMark, { aiKind } from "@/components/calls/AiMark";
import Button, { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { cx } from "@/components/ui/cx";

const steps = [
  {
    title: "Nabór",
    text: "Sprawdź instytucję, termin i kwotę. Ten krok tylko pokazuje, do czego składany jest wniosek.",
  },
  {
    title: "Firma",
    text: "Dane z profilu firmy trafią tutaj: NIP, wielkość i branża. Na razie nic nie wysyłamy.",
  },
  {
    title: "Projekt",
    text: "Cel, kwota i województwo z preferencji. Formularz projektu dojdzie w kolejnym kroku prac.",
  },
  {
    title: "Dokumenty",
    text: "Regulamin, wniosek i załączniki. To jest szkielet ścieżki, bez wysyłki do instytucji.",
  },
];

// useParams() zna id dopiero w przegladarce, a przy cacheComponents next build prerenderuje strone -
// Suspense pozwala wyrenderowac reszte layoutu z gory i dociagnac te czesc po stronie klienta.
export default function ApplyPage() {
  return (
    <Suspense fallback={null}>
      <ApplyContent />
    </Suspense>
  );
}

function ApplyContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [step, setStep] = useState(0);
  const calls = useQuery({
    queryKey: queryKeys.calls.detail(id),
    queryFn: () => api.calls.get(id),
  });
  // A closed call opens on its detail page, but there is nothing left to apply for
  const call = calls.data && calls.data.status !== "closed" ? calls.data : undefined;
  const current = steps[step] ?? steps[0];

  return (
    <>
      <PageHeader
        title="Wniosek"
        description="Szkic ścieżki składania dokumentów. Nic stąd nie wychodzi do instytucji."
        actions={
          <ButtonLink href="/calls" variant="secondary">
            Wróć do naborów
          </ButtonLink>
        }
      />

      {calls.isPending && <Skeleton className="h-64 rounded-card" />}

      {calls.isSuccess && !call && (
        <EmptyState
          icon="search"
          title="Nie ma takiego naboru"
          description="Wróć do listy i wybierz konkurs jeszcze raz."
          action={
            <ButtonLink href="/calls" variant="secondary">
              Lista naborów
            </ButtonLink>
          }
        />
      )}

      {call && (
        <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          <ol className="flex gap-2 overflow-auto lg:flex-col">
            {steps.map((item, index) => (
              <li key={item.title}>
                <button
                  type="button"
                  onClick={() => setStep(index)}
                  aria-current={index === step ? "step" : undefined}
                  className={cx(
                    "flex w-full items-center gap-3 rounded-full px-3 py-2 text-left text-sm",
                    index === step ? "bg-ink font-semibold text-canvas" : "text-ink-muted hover:bg-surface-muted hover:text-ink",
                  )}
                >
                  <span className="font-serif text-base">0{index + 1}</span>
                  {item.title}
                </button>
              </li>
            ))}
          </ol>

          <section className="rounded-panel border border-line bg-canvas px-5 py-6 sm:px-8">
            <p className="text-sm text-ink-muted">
              {call.institution || "Instytucja niepodana"}
              {call.institution && <AiMark kind={aiKind(call, "institution")} />}
            </p>
            <h2 className="mt-2 font-serif text-3xl leading-tight font-medium text-balance">{call.title}</h2>
            <h3 className="mt-8 font-serif text-2xl font-medium">{current.title}</h3>
            <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink-muted">{current.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>
                Wstecz
              </Button>
              {step < steps.length - 1 ? (
                <Button className="font-bold" onClick={() => setStep((value) => value + 1)}>
                  Dalej
                </Button>
              ) : (
                <Button className="font-bold" disabled>
                  Wysyłka później
                </Button>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
