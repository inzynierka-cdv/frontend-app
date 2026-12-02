"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { useMe } from "@/hooks/useMe";
import Button, { ButtonLink } from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import Skeleton from "@/components/ui/Skeleton";
import { cx } from "@/components/ui/cx";

type NavLink = { href: string; label: string; icon: IconName };

const groups: { label?: string; links: NavLink[] }[] = [
  { links: [{ href: "/", label: "Start", icon: "home" }] },
  {
    label: "Twoja firma",
    links: [
      { href: "/onboarding/company", label: "Dodaj firmę", icon: "building" },
      { href: "/onboarding/preferences", label: "Preferencje", icon: "sliders" },
    ],
  },
  {
    label: "Dotacje",
    links: [
      { href: "/calls", label: "Nabory", icon: "list" },
      { href: "/shortlist", label: "Shortlista", icon: "bookmark" },
    ],
  },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function initials(email: string) {
  const [first = "", second = ""] = email.split("@")[0].split(/[._-]+/);
  return (second ? first[0] + second[0] : first.slice(0, 2)).toUpperCase();
}

function Brand() {
  return (
    <Link
      href="/"
      aria-label="Dotacje MŚP – start"
      className="flex items-center gap-2.5 rounded-control px-2 py-1 text-[15px] font-semibold tracking-tight text-ink"
    >
      <svg viewBox="0 0 28 28" aria-hidden="true" className="size-7 shrink-0">
        <rect width="28" height="28" rx="7" className="fill-accent" />
        <path
          d="M8 19.5h4v-4h4v-4h4"
          fill="none"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-on-accent"
        />
        <circle cx="20" cy="8.5" r="1.75" className="fill-on-accent" />
      </svg>
      Dotacje MŚP
    </Link>
  );
}

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: me, isPending } = useMe();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenOn(null);
      toggleRef.current?.focus();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function logout() {
    await api.auth.logout();
    queryClient.removeQueries({ queryKey: queryKeys.auth.me });
    router.push("/login");
  }

  const close = () => setOpenOn(null);

  let account;
  if (isPending) {
    account = (
      <div className="flex items-center gap-3 px-2 py-1.5">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-4 flex-1" />
      </div>
    );
  } else if (me) {
    account = (
      <div className="flex items-center gap-3 px-2 py-1.5">
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-active text-xs font-semibold text-ink-muted"
        >
          {initials(me.email)}
        </span>
        <div className="flex min-w-0 flex-1 flex-col items-start">
          <span title={me.email} className="w-full truncate text-sm text-ink">
            {me.email}
          </span>
          <button
            type="button"
            onClick={logout}
            className="-mx-1 rounded-[4px] px-1 text-[13px] text-ink-muted transition-colors hover:text-ink"
          >
            Wyloguj
          </button>
        </div>
      </div>
    );
  } else {
    account = (
      <div className="flex flex-col gap-2 px-2">
        <ButtonLink href="/register" size="sm" block onClick={close}>
          Rejestracja
        </ButtonLink>
        <ButtonLink href="/login" variant="secondary" size="sm" block onClick={close}>
          Logowanie
        </ButtonLink>
      </div>
    );
  }

  return (
    <>
      {open && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-20 bg-ink/25 lg:hidden"
          onClick={close}
        />
      )}
      <nav
        aria-label="Główna"
        className="sticky top-0 z-30 bg-canvas lg:flex lg:h-dvh lg:w-[236px] lg:shrink-0 lg:flex-col lg:px-3 lg:py-4"
      >
        <div className="flex h-14 items-center justify-between px-2 lg:mb-6 lg:h-auto lg:px-0">
          <Brand />
          <Button
            ref={toggleRef}
            variant="ghost"
            className="size-10 px-0 lg:hidden"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="nav-panel"
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            <Icon name={open ? "close" : "menu"} className="size-5" />
          </Button>
        </div>

        <div
          id="nav-panel"
          className={cx(
            "flex-1 flex-col",
            open
              ? "absolute inset-x-0 top-full flex border-b border-line bg-canvas px-3 pt-2 pb-4 shadow-raised"
              : "hidden",
            "lg:static lg:flex lg:border-0 lg:p-0 lg:shadow-none",
          )}
        >
          <div className="flex flex-col gap-5">
            {groups.map((group, i) => (
              <div key={i}>
                {group.label && (
                  <p className="mb-1.5 px-2.5 text-xs font-medium text-ink-subtle">{group.label}</p>
                )}
                <ul className="flex flex-col gap-0.5">
                  {group.links.map((l) => {
                    const active = isActive(pathname, l.href);
                    return (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          onClick={close}
                          aria-current={active ? "page" : undefined}
                          className={cx(
                            "flex h-10 items-center gap-2.5 rounded-control px-2.5 text-[15px] transition-colors duration-150 ease-out lg:h-9 lg:text-sm",
                            active
                              ? "bg-active font-medium text-ink"
                              : "text-ink-muted hover:bg-active/60 hover:text-ink",
                          )}
                        >
                          <Icon name={l.icon} className={cx("size-4", active ? "text-ink" : "text-ink-subtle")} />
                          {l.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-line pt-4 lg:mt-auto">{account}</div>
        </div>
      </nav>
    </>
  );
}
