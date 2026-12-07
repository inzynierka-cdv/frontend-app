"use client";

import Link from "next/link";
import { brandName } from "@/brand";
import Mark from "@/components/brand/Mark";
import { ButtonLink } from "@/components/ui/Button";

export default function PublicHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
      <Link href="/" className="inline-flex items-center gap-2 font-serif text-xl tracking-tight text-ink">
        <Mark />
        {brandName}
      </Link>
      <nav aria-label="Konto" className="flex items-center gap-2">
        <ButtonLink href="/login" variant="ghost" size="sm">
          Zaloguj się
        </ButtonLink>
        <ButtonLink href="/register" size="sm" className="font-semibold">
          Załóż konto
        </ButtonLink>
      </nav>
    </header>
  );
}
