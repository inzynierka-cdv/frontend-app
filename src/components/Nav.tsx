"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { useMe } from "@/hooks/useMe";

const links = [
  { href: "/", label: "Start" },
  { href: "/onboarding/company", label: "Dodaj firmę" },
  { href: "/onboarding/preferences", label: "Preferencje" },
  { href: "/calls", label: "Nabory" },
  { href: "/shortlist", label: "Shortlista" },
];

export default function Nav() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: me } = useMe();

  async function logout() {
    await api.auth.logout();
    queryClient.removeQueries({ queryKey: queryKeys.auth.me });
    router.push("/login");
  }

  return (
    <nav className="flex items-center gap-4 border-b p-4">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="hover:underline">{l.label}</Link>
      ))}
      <div className="ml-auto flex gap-3">
        {me ? (
          <>
            <span className="text-sm">{me.email}</span>
            <button onClick={logout} className="underline">Wyloguj</button>
          </>
        ) : (
          <>
            <Link href="/login" className="hover:underline">Logowanie</Link>
            <Link href="/register" className="hover:underline">Rejestracja</Link>
          </>
        )}
      </div>
    </nav>
  );
}