import { describe, expect, it } from "vitest";
import { ApiError } from "@/api/http";
import { lookupErrorMessage } from "./lookupError";

const backendError = (status: number, code: string) =>
  new ApiError(status, { detail: { code, message: "English message" } });

describe("lookupErrorMessage", () => {
  it("tłumaczy kody błędów z backendu", () => {
    expect(lookupErrorMessage(backendError(422, "invalid_identifier"))).toBe(
      "Ten numer nie jest poprawnym NIP ani REGON. Sprawdź cyfry.",
    );
    expect(lookupErrorMessage(backendError(404, "company_not_found"))).toBe(
      "Nie znaleźliśmy firmy o tym numerze w rejestrach.",
    );
    expect(lookupErrorMessage(backendError(503, "registry_unavailable"))).toBe(
      "Rejestry chwilowo nie odpowiadają. Spróbuj za chwilę.",
    );
  });
  it("przy wygasłej sesji prosi o zalogowanie", () => {
    expect(lookupErrorMessage(new ApiError(401, { detail: "Brak aktywnej sesji" }))).toBe(
      "Zaloguj się, żeby pobrać dane firmy.",
    );
  });
  it("nie pokazuje kodu HTTP przy nieznanym błędzie", () => {
    expect(lookupErrorMessage(new ApiError(500, null))).toBe("Coś poszło nie tak. Spróbuj ponownie.");
    expect(lookupErrorMessage(new TypeError("Failed to fetch"))).toBe("Coś poszło nie tak. Spróbuj ponownie.");
  });
});
