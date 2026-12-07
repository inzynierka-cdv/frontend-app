import { describe, expect, it } from "vitest";
import { initials } from "./initials";

describe("initials", () => {
  it("bierze pierwsze litery członów nazwy", () => {
    expect(initials("test-ui@example.com")).toBe("TU");
    expect(initials("jan.kowalski@firma.pl")).toBe("JK");
  });
  it("jeden człon daje dwie pierwsze litery", () => {
    expect(initials("biuro@firma.pl")).toBe("BI");
  });
  it("pomija puste człony na początku", () => {
    expect(initials("_jan@firma.pl")).toBe("JA");
    expect(initials(".jan.nowak@firma.pl")).toBe("JN");
  });
  it("bez liter w nazwie zwraca znak zapytania", () => {
    expect(initials("@firma.pl")).toBe("?");
    expect(initials("_-@firma.pl")).toBe("?");
  });
});
