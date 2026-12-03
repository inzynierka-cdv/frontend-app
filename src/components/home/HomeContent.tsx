"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useMe } from "@/hooks/useMe";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import EligibilityBadge from "@/components/calls/EligibilityBadge";
import type { Eligibility } from "@/lib/schemas/call";

const steps = [
  {
    title: "Dane firmy",
    text: "Wpisz NIP lub REGON – nazwę, adres i główne PKD pobierzemy z rejestru.",
    href: "/onboarding/company",
    action: "Uzupełnij dane firmy",
  },
  {
    title: "Preferencje projektu",
    text: "Czego dotyczy projekt, gdzie go realizujesz i jakiej kwoty potrzebujesz.",
    href: "/onboarding/preferences",
    action: "Ustaw preferencje",
  },
  {
    title: "Dopasowane nabory",
    text: "Każdy nabór dostaje status szansy, więc od razu widzisz, gdzie warto składać wniosek.",
    href: "/calls",
    action: "Przeglądaj nabory",
  },
];

const checks = [
  { term: "Wielkość firmy", text: "Mikro, mała czy średnia – liczymy z zatrudnienia, obrotu i sumy bilansowej." },
  { term: "Miejsce realizacji", text: "Wiele naborów jest regionalnych. Liczy się województwo projektu, nie siedziby." },
  { term: "Branża (PKD)", text: "Część naborów jest otwarta tylko dla wybranych kodów PKD." },
  { term: "Forma i kwota wsparcia", text: "Dotacja, pożyczka, bon albo grant kaskadowy – i czy kwota mieści się w widełkach." },
  { term: "Pomoc de minimis", text: "Suma pomocy z ostatnich 3 lat nie może przekroczyć 300 000 EUR." },
  { term: "Sytuacja firmy", text: "Zaległości w ZUS i podatkach, trudna sytuacja finansowa, nakaz zwrotu pomocy." },
];

const statuses: { value: Eligibility; text: string }[] = [
  { value: "ELIGIBLE", text: "Spełniasz warunki, które mogliśmy sprawdzić." },
  { value: "MAYBE", text: "Brakuje danych, żeby to rozstrzygnąć – uzupełnij preferencje." },
  { value: "NOT_ELIGIBLE", text: "Co najmniej jeden warunek wyklucza Twoją firmę." },
];

function StepNumber({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="mt-px grid size-6 shrink-0 place-items-center rounded-full bg-active text-xs font-semibold text-ink tabular-nums"
    >
      {n}
    </span>
  );
}

function StepBody({ title, text, extra }: { title: string; text: string; extra?: ReactNode }) {
  return (
    <div className="min-w-0 flex-1">
      <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{text}</p>
      {extra}
    </div>
  );
}

const statusRow = (
  <div className="mt-3 flex flex-wrap gap-1.5">
    {statuses.map((s) => (
      <EligibilityBadge key={s.value} value={s.value} />
    ))}
  </div>
);

function GuestHome() {
  return (
    <>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
        <div className="lg:pt-2">
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight text-balance text-ink sm:text-[32px]">
            Dobierz dotację do swojej firmy
          </h1>
          <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-pretty text-ink-muted">
            Podaj NIP i kilka informacji o projekcie. Sprawdzimy aktualne nabory i pokażemy, gdzie się
            kwalifikujesz, a gdzie brakuje danych.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/register">Załóż konto</ButtonLink>
            <ButtonLink href="/login" variant="secondary">
              Mam już konto
            </ButtonLink>
          </div>
        </div>

        <Card>
          <h2 className="px-5 pt-5 text-sm font-medium text-ink-muted sm:px-6">Jak to działa</h2>
          <ol className="divide-y divide-line-soft px-5 sm:px-6">
            {steps.map((step, i) => (
              <li key={step.href} className="flex gap-4 py-5">
                <StepNumber n={i + 1} />
                <StepBody title={step.title} text={step.text} extra={i === 2 ? statusRow : undefined} />
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <section aria-labelledby="checks-title" className="mt-16 border-t border-line pt-10">
        <h2 id="checks-title" className="text-lg font-semibold tracking-tight text-ink">
          Co bierzemy pod uwagę przy dobieraniu naborów
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {checks.map((c) => (
            <div key={c.term}>
              <dt className="text-[15px] font-medium text-ink">{c.term}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-ink-muted">{c.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

function MemberHome() {
  return (
    <>
      <PageHeader
        title="Start"
        description="Uzupełnij dane firmy i preferencje, a lista naborów pokaże Twoją szansę w każdym z nich."
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card>
          <h2 className="px-5 pt-5 text-sm font-medium text-ink-muted sm:px-6">Kolejne kroki</h2>
          <ol className="p-2 sm:p-3">
            {steps.map((step, i) => (
              <li key={step.href}>
                <Link
                  href={step.href}
                  className="group flex items-start gap-4 rounded-control px-3 py-4 transition-colors duration-150 ease-out hover:bg-surface-muted"
                >
                  <StepNumber n={i + 1} />
                  <StepBody title={step.title} text={step.text} />
                  <span className="hidden shrink-0 items-center gap-1.5 self-center text-sm font-medium text-accent sm:flex">
                    {step.action}
                    <Icon name="arrow-right" className="transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
                  </span>
                  <Icon name="arrow-right" className="self-center text-ink-subtle sm:hidden" />
                </Link>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-sm font-medium text-ink-muted">Co oznaczają statusy</h2>
          <ul className="mt-4 flex flex-col gap-4">
            {statuses.map((s) => (
              <li key={s.value}>
                <EligibilityBadge value={s.value} />
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{s.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-line-soft pt-4">
            <ButtonLink href="/shortlist" variant="secondary" size="sm">
              <Icon name="bookmark" />
              Przeglądaj zapisane
            </ButtonLink>
          </div>
        </Card>
      </div>
    </>
  );
}

function HomeSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-3 lg:col-span-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-5 w-full max-w-md" />
      </div>
      <Skeleton className="h-72 rounded-card" />
      <Skeleton className="h-72 rounded-card" />
    </div>
  );
}

export default function HomeContent() {
  const { data: me, isPending } = useMe();
  if (isPending) return <HomeSkeleton />;
  return me ? <MemberHome /> : <GuestHome />;
}
