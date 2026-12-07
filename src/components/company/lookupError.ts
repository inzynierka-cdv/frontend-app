import { ApiError } from "@/api/http";

const messages: Record<string, string> = {
  invalid_identifier: "Ten numer nie jest poprawnym NIP ani REGON. Sprawdź cyfry.",
  company_not_found: "Nie znaleźliśmy firmy o tym numerze w rejestrach.",
  registry_unavailable: "Rejestry chwilowo nie odpowiadają. Spróbuj za chwilę.",
};

export function lookupErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Zaloguj się, żeby pobrać dane firmy.";
    const code = (error.body as { detail?: { code?: string } } | null)?.detail?.code;
    if (code && messages[code]) return messages[code];
  }
  return "Coś poszło nie tak. Spróbuj ponownie.";
}
