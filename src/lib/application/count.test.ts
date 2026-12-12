import { describe, expect, it } from "vitest";
import { countChars, countWords, limitLabel, measure } from "./count";

describe("countChars", () => {
  it("liczy Enter jako jeden znak", () => {
    expect(countChars("a\r\nb")).toBe(3);
    expect(countChars("ab\n")).toBe(3);
  });

  it("liczy emoji jako jeden znak", () => {
    expect(countChars("ok 👍")).toBe(4);
  });
});

describe("countWords", () => {
  it("liczy słowa oddzielone dowolnymi białymi znakami", () => {
    expect(countWords("  dwa  słowa\n")).toBe(2);
    expect(countWords("")).toBe(0);
    expect(countWords("   ")).toBe(0);
  });
});

describe("measure", () => {
  it("pokazuje przekroczenie limitu znaków bez obcinania", () => {
    const m = measure("x".repeat(12000), { unit: "chars", max: 4000 });
    expect(m).toMatchObject({ used: 12000, max: 4000, over: true, under: false });
    expect(limitLabel(m)).toBe("12 000 / 4 000 znaków");
  });

  it("zgłasza za mało słów tylko dla niepustego tekstu", () => {
    const limit = { unit: "words" as const, min: 50, max: 250 };
    expect(measure("jedno słowo", limit).under).toBe(true);
    expect(measure("", limit).under).toBe(false);
  });

  it("opisuje limit słów z minimum", () => {
    const words = Array.from({ length: 120 }, () => "słowo").join(" ");
    expect(limitLabel(measure(words, { unit: "words", min: 50, max: 250 }))).toBe("120 / 50–250 słów");
  });

  it("opisuje limit słów bez minimum", () => {
    expect(limitLabel(measure("a b", { unit: "words", max: 250 }))).toBe("2 / 250 słów");
  });
});
