import { describe, expect, it } from "vitest";
import { isValidNip, isValidRegon } from "./identifiers";

describe("isValidNip", () => {
  it.each(["1234563218", "1111111111", "2222222222"])("przyjmuje NIP z poprawną sumą: %s", (nip) => {
    expect(isValidNip(nip)).toBe(true);
  });
  it.each(["1234567890", "1234563219", "123456321", "12345632180", "123456321a"])("odrzuca %s", (nip) => {
    expect(isValidNip(nip)).toBe(false);
  });
});

describe("isValidRegon", () => {
  it.each(["123456785", "987654326", "12345678901235"])("przyjmuje REGON z poprawną sumą: %s", (regon) => {
    expect(isValidRegon(regon)).toBe(true);
  });
  it.each(["123456789", "987654321", "12345678901234", "1234567", "1234567890"])("odrzuca %s", (regon) => {
    expect(isValidRegon(regon)).toBe(false);
  });
  it("przyjmuje REGON, w którym suma daje 10 (cyfra kontrolna 0)", () => {
    expect(isValidRegon("000000030")).toBe(true);
  });
});
