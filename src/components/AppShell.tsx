"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Nav from "@/components/Nav";
import { useMe } from "@/hooks/useMe";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: me, isPending, isError } = useMe();

  useEffect(() => {
    if (!isPending && (isError || !me)) router.replace("/login");
  }, [isError, isPending, me, router]);

  const ready = Boolean(me);

  return (
    <div className={ready ? "flex min-h-dvh flex-col lg:flex-row" : "min-h-dvh bg-canvas"}>
      {ready && <Nav />}
      <main
        hidden={!ready}
        inert={!ready ? true : undefined}
        aria-hidden={ready ? undefined : true}
        className={ready ? "flex min-w-0 flex-1 flex-col lg:py-3 lg:pr-3" : undefined}
      >
        <div className={ready ? "flex-1 bg-surface lg:rounded-panel lg:border lg:border-line" : undefined}>
          <div className={ready ? "mx-auto max-w-[1120px] px-4 pt-6 pb-16 sm:px-8 sm:pt-8 lg:px-10 lg:pt-10" : undefined}>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
