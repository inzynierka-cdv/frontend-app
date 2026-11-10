import { api } from "@/api";

const enabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";

export default function GoogleButton({ label = "Zaloguj przez Google" }: { label?: string }) {
  if (!enabled) return null;

  return (
    <>
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <span className="h-px flex-1 bg-gray-300" />
        lub
        <span className="h-px flex-1 bg-gray-300" />
      </div>
      <a href={api.auth.googleLoginUrl()} className="border px-3 py-1 text-center">
        {label}
      </a>
    </>
  );
}