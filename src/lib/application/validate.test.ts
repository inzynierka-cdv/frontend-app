import { describe, expect, it } from "vitest";
import type { ApplicationField } from "@/lib/schemas/application";
import { fieldError } from "./validate";

const text: ApplicationField = { id: "title", type: "text", label: "Tytuł", required: true, limit: { unit: "chars", max: 5 } };
const words: ApplicationField = { id: "about", type: "textarea", label: "Opis", required: false, limit: { unit: "words", min: 3, max: 4 } };
const number: ApplicationField = { id: "amount", type: "number", label: "Kwota", required: true, unit: "zł" };
const start: ApplicationField = { id: "startDate", type: "date", label: "Data rozpoczęcia", required: true };
const end: ApplicationField = { id: "endDate", type: "date", label: "Data zakończenia", required: true };
const doc: ApplicationField = { id: "plan", type: "document", label: "Plan", required: true, attachment: "plan" };

describe("fieldError", () => {
  it("wymaga wypełnienia pola obowiązkowego", () => {
    expect(fieldError(text, {})).toBe("Uzupełnij to pole");
    expect(fieldError(text, { title: "   " })).toBe("Uzupełnij to pole");
  });

  it("pomija puste pole nieobowiązkowe", () => {
    expect(fieldError(words, {})).toBeNull();
  });

  it("mówi, o ile tekst jest za długi", () => {
    expect(fieldError(text, { title: "abcdefg" })).toBe("Za długie o 2 znaki");
    expect(fieldError(words, { about: "a b c d e f" })).toBe("Za długie o 2 słowa");
    expect(fieldError(text, { title: "abcdef" })).toBe("Za długie o 1 znak");
  });

  it("pilnuje minimum słów", () => {
    expect(fieldError(words, { about: "a b" })).toBe("Za krótkie – minimum 3 słowa");
  });

  it("sprawdza liczbę", () => {
    expect(fieldError(number, { amount: "dużo" })).toBe("Podaj liczbę");
    expect(fieldError(number, { amount: "150000" })).toBeNull();
    expect(fieldError(number, { amount: "150 000,50" })).toBeNull();
  });

  it("sprawdza format daty", () => {
    expect(fieldError(start, { startDate: "01.09.2026" })).toBe("Podaj datę w formacie rrrr-mm-dd");
    expect(fieldError(start, { startDate: "2026-02-30" })).toBe("Podaj datę w formacie rrrr-mm-dd");
  });

  it("pilnuje kolejności dat", () => {
    expect(fieldError(end, { startDate: "2026-09-01", endDate: "2026-08-01" })).toBe(
      "Data zakończenia jest wcześniejsza niż data rozpoczęcia",
    );
    expect(fieldError(end, { startDate: "2026-09-01", endDate: "2026-09-01" })).toBeNull();
  });

  it("nie waliduje dokumentów", () => {
    expect(fieldError(doc, {})).toBeNull();
  });
});
