"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/api";

function Callback() {
  const router = useRouter();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const error = params.get("error");

  useEffect(() => {
    if (error) return;
    queryClient
      .invalidateQueries({ queryKey: queryKeys.auth.me })
      .then(() => router.replace("/calls"));
  }, [error, queryClient, router]);

  if (error) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-red-600">Logowanie przez Google nie powiodło się ({error}).</p>
        <Link href="/login" className="underline">Wróć do logowania</Link>
      </div>
    );
  }

  return <p>Logowanie…</p>;
}

export default function CallbackPage() {
  return (
    <Suspense fallback={<p>Logowanie…</p>}>
      <Callback />
    </Suspense>
  );
}