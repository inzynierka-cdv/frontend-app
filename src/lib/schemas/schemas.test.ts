import { describe, expect, it } from "vitest";
import { identifierSchema } from "./company";
import { registerSchema } from "./auth";

describe("identifierSchema", () => {
  it.each(["1111111111", "123456789", "12345678901234"])("przyjmuje %s", (value) => {
    expect(identifierSchema.safeParse(value).success).toBe(true);
  });

  it.each(["123", "11111111111", "abcdefghij"])("odrzuca %s", (value) => {
    expect(identifierSchema.safeParse(value).success).toBe(false);
  });
});

describe("registerSchema", () => {
  it("odrzuca różne hasła i pokazuje błąd pod powtórzeniem", () => {
    const result = registerSchema.safeParse({
      email: "jan@firma.pl",
      password: "haslo1234",
      confirmPassword: "inne12345",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["confirmPassword"]);
  });

  it("przyjmuje poprawne dane", () => {
    const result = registerSchema.safeParse({
      email: "jan@firma.pl",
      password: "haslo1234",
      confirmPassword: "haslo1234",
    });
    expect(result.success).toBe(true);
  });
});