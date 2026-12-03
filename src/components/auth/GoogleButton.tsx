"use client";

import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { ApiError } from "@/api/http";
import Alert from "@/components/ui/Alert";
import { googleButtonWidth } from "@/components/auth/googleWidth";

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

const googleErrors: Record<string, string> = {
  invalid_google_token: "Nie udało się potwierdzić logowania Google. Spróbuj ponownie.",
  google_email_not_verified: "Google nie potwierdziło Twojego adresu email.",
  google_account_conflict: "Ten email jest już połączony z innym kontem Google.",
  google_not_configured: "Logowanie przez Google jest chwilowo niedostępne.",
  google_unavailable: "Nie udało się połączyć z Google. Spróbuj za chwilę.",
};

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const code = (error.body as { detail?: { code?: string } } | null)?.detail?.code;
    if (code && googleErrors[code]) return googleErrors[code];
  }
  return "Logowanie przez Google nie powiodło się.";
}

type Props = { text?: "signin_with" | "signup_with" | "continue_with" };

export default function GoogleButton({ text = "signin_with" }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const login = useMutation({
    mutationFn: (idToken: string) => api.auth.loginWithGoogle(idToken),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
      router.push("/calls");
    },
  });

  const slot = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const element = slot.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(googleButtonWidth(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (!clientId) return null;

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <div className="flex items-center gap-3 text-[13px] text-ink-subtle">
        <span className="h-px flex-1 bg-line" />
        lub
        <span className="h-px flex-1 bg-line" />
      </div>
      <div ref={slot} className="flex min-h-10 justify-center">
        {width && (
          <GoogleLogin
            text={text}
            shape="rectangular"
            width={String(width)}
            onSuccess={(response) => {
              if (response.credential) login.mutate(response.credential);
            }}
          />
        )}
      </div>
      {login.isPending && <p className="text-center text-sm text-ink-muted">Loguję…</p>}
      {login.isError && <Alert tone="danger">{errorMessage(login.error)}</Alert>}
    </GoogleOAuthProvider>
  );
}