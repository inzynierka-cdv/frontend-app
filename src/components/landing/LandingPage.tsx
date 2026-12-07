"use client";

import { useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { brandName } from "@/brand";
import { useMe } from "@/hooks/useMe";
import { ButtonLink } from "@/components/ui/Button";
import ThemeSwitch from "@/components/theme/ThemeSwitch";
import PublicHeader from "@/components/landing/PublicHeader";

const steps = [
  {
    title: "Profil firmy",
    text: "NIP, wielkość i branża wystarczą, żeby odsiać nabory, które i tak nie są dla Ciebie.",
  },
  {
    title: "Lista naborów",
    text: "Jedno miejsce na dotacje, pożyczki i bony. Widzisz termin, kwotę i instytucję.",
  },
  {
    title: "Wniosek",
    text: "Z wybranego naboru przechodzisz do ścieżki składania dokumentów, bez szukania regulaminu od zera.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { data: me } = useMe();

  useEffect(() => {
    if (me) router.replace("/calls");
  }, [me, router]);

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <PublicHeader />
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:pt-16 lg:pb-20">
          <div>
            <p className="text-sm text-ink-muted">Dla małych i średnich firm</p>
            <h1 className="mt-4 max-w-[16ch] font-serif text-5xl leading-[1.05] font-medium tracking-tight text-balance sm:text-6xl">
              Nie przegap dofinansowania, które było do wzięcia.
            </h1>
            <p className="mt-6 max-w-[42ch] text-lg leading-relaxed text-ink-muted">
              {brandName} zbiera nabory dla MŚP i prowadzi od wyboru konkursu do wniosku.
              Zanim wejdziesz do listy, załóż konto.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/register" className="h-12 px-6 font-semibold">
                Załóż konto
              </ButtonLink>
              <ButtonLink href="/login" variant="secondary" className="h-12 px-6">
                Mam już konto
              </ButtonLink>
            </div>
          </div>
          <figure className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] sm:aspect-[5/4]">
              <Image
                src="/images/desk.jpg"
                alt="Osoba pracująca nad dokumentami przy biurku"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="absolute right-4 bottom-4 left-4 rounded-2xl bg-canvas/90 px-4 py-3 text-sm text-ink backdrop-blur-sm">
              Najpierw konto. Potem firma, preferencje i nabory.
            </figcaption>
          </figure>
        </section>

        <section className="border-y border-line bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <article key={step.title}>
                <p className="font-serif text-3xl text-ink-subtle">0{index + 1}</p>
                <h2 className="mt-3 font-serif text-2xl font-medium">{step.title}</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px]">
            <Image
              src="/images/workshop.jpg"
              alt="Warsztat małej firmy produkcyjnej"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="font-serif text-4xl leading-tight font-medium text-balance">
              Dla firm, które nie mają etatu od czytania regulaminów.
            </h2>
            <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-ink-muted">
              Mikro, małe i średnie przedsiębiorstwa. Jeden widok naborów, krótka ścieżka
              do wniosku i miejsce na dane firmy oraz preferencje projektu.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <h2 className="font-serif text-4xl leading-tight font-medium">Od naboru do papierów.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">
              Na liście konkursów nie zapisujesz naboru na później w tym samym przycisku, którym
              zaczynasz wniosek. Gwiazdka zostaje przy shortliście. Wniosek ma własny, wyraźny krok.
            </p>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[28px]">
            <Image
              src="/images/team.jpg"
              alt="Zespół omawiający dokumenty przy stole"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#1f4d38] text-[#f6f1e8]">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#143528] to-transparent" />
          <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-16 sm:px-8">
            <h2 className="max-w-[18ch] font-serif text-4xl leading-tight font-medium sm:text-5xl">
              Załóż konto i zobacz nabory dla swojej firmy.
            </h2>
            <ButtonLink href="/register" className="h-12 bg-[#f6f1e8] px-6 font-semibold text-[#1c1915] hover:bg-white">
              Zacznij
            </ButtonLink>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="text-sm text-ink-muted">{brandName}</p>
        <ThemeSwitch />
      </footer>
    </div>
  );
}
