"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { useMe } from "@/hooks/useMe";
import Button, { ButtonLink } from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import Skeleton from "@/components/ui/Skeleton";
import { cx } from "@/components/ui/cx";
import { initials } from "@/components/initials";
import ThemeSwitch from "@/components/theme/ThemeSwitch";
import { brandName } from "@/brand";
import Mark from "@/components/brand/Mark";

type NavLink = { href: string; label: string; icon: IconName };

const groups: { label?: string; links: NavLink[] }[] = [
  {
    links: [
      { href: "/calls", label: "Nabory", icon: "list" },
      { href: "/shortlist", label: "Shortlista", icon: "bookmark" },
    ],
  },
  {
    label: "Twoja firma",
    links: [
      { href: "/onboarding/company", label: "Dodaj firmę", icon: "building" },
      { href: "/onboarding/preferences", label: "Preferencje", icon: "sliders" },
    ],
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/calls") return pathname === "/calls" || pathname.startsWith("/calls/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand() {
  return (
    <Link
      href="/calls"
      aria-label={`${brandName} – start`}
      className="inline-flex items-center gap-2 rounded-control px-2.5 py-1 font-serif text-xl tracking-tight text-ink"
    >
      <Mark />
      {brandName}
    </Link>
  );
}

export default function Nav() {
  const company = useQuery({
    queryKey: queryKeys.companies.me,
    queryFn: () => api.companies.get(),
  });
  const companyLabel = company.data ? "Moja firma" : "Dodaj firmę";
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
    router.push("/");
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
                    const label = l.href === "/onboarding/company" ? companyLabel : l.label;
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
                          {label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-line pt-4 lg:mt-auto">
            <ThemeSwitch />
            {account}
          </div>
        </div>
      </nav>
    </>
  );
}
