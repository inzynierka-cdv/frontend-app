"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import PublicHeader from "@/components/landing/PublicHeader";
import { useMe } from "@/hooks/useMe";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: me } = useMe();

  useEffect(() => {
    if (me) router.replace("/calls");
  }, [me, router]);

  return (
    <div className="min-h-dvh bg-canvas">
      <PublicHeader />
      <div className="mx-auto max-w-lg px-4 pt-8 pb-16">{children}</div>
    </div>
  );
}
