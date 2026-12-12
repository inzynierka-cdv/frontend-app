import { describe, expect, it } from "vitest";
import { extendGuide, guideGroups, guideHeading, guideOverview } from "./guide";

describe("guideGroups", () => {
  it("nazywa grupy zależnie od kroku i pomija puste", () => {
    const guide = { intro: "Wstęp.", prepare: ["A."], reviewers: [], tips: ["B."] };
    expect(guideGroups(guide, "section").map((g) => g.title)).toEqual(["Przygotuj", "Wskazówki"]);
    expect(guideGroups(guide, "summary").map((g) => g.title)).toEqual(["Co sprawdzić", "Najczęstsze braki"]);
    expect(guideGroups(guide, "submit").map((g) => g.title)).toEqual(["Przygotuj do wysyłki", "Wskazówki"]);
  });

  it("bez list nie ma grup", () => {
    expect(guideGroups({ intro: "Wstęp." }, "section")).toEqual([]);
  });
});

describe("guideOverview", () => {
  it("wylicza grupy w jednym zdaniu", () => {
    const groups = guideGroups({ intro: "x", prepare: ["a"], reviewers: ["b"], tips: ["c"] }, "section");
    expect(guideOverview(groups)).toBe("Przygotuj, na co patrzą oceniający, wskazówki");
  });
});

describe("guideHeading", () => {
  it("ma nagłówek dla kroków formularza", () => {
    expect(guideHeading.section).toBe("Jak dobrze wypełnić tę część");
  });
});

describe("extendGuide", () => {
  it("dokłada punkty na końcu list i zostawia wstęp bazy", () => {
    const base = { intro: "Baza.", prepare: ["a"], tips: ["t"] };
    expect(extendGuide(base, { prepare: ["b"], reviewers: ["r"] })).toEqual({
      intro: "Baza.",
      prepare: ["a", "b"],
      reviewers: ["r"],
      tips: ["t"],
    });
  });

  it("może podmienić wstęp i nie tworzy pustych list", () => {
    expect(extendGuide({ intro: "Baza." }, { intro: "Nowy." })).toEqual({
      intro: "Nowy.",
      prepare: undefined,
      reviewers: undefined,
      tips: undefined,
    });
  });
});
