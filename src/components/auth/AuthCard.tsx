import Link from "next/link";
import type { FormEventHandler, ReactNode } from "react";

export default function AuthCard({
  title,
  description,
  footer,
  onSubmit,
  children,
}: {
  title: string;
  description: string;
  footer: ReactNode;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-[400px] flex-col gap-5 py-4 sm:py-12">
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex flex-col gap-5 rounded-panel border border-line bg-surface p-6 shadow-card sm:p-8"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{description}</p>
        </div>
        {children}
      </form>
      <p className="text-center text-sm text-ink-muted">{footer}</p>
    </div>
  );
}

export function AuthLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="font-medium text-accent underline-offset-4 transition-colors hover:text-accent-hover hover:underline"
    >
      {children}
    </Link>
  );
}
