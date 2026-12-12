import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import StepHeader from "./StepHeader";

const guide = {
  intro: "Pokazujesz, kto kupi produkt.",
  prepare: ["Dane o rynku."],
  reviewers: ["Kryterium TAK/NIE."],
  tips: ["Przygotuj model wcześniej."],
};

describe("StepHeader", () => {
  const html = renderToStaticMarkup(createElement(StepHeader, { title: "Rynek i opłacalność", guide, kind: "section" }));

  it("wstęp jest zawsze widoczny pod nagłówkiem, poza zwijanym blokiem", () => {
    const details = html.slice(html.indexOf("<details"));
    expect(html.indexOf("<h2")).toBeLessThan(html.indexOf(guide.intro));
    expect(html.indexOf(guide.intro)).toBeLessThan(html.indexOf("<details"));
    expect(details).not.toContain(guide.intro);
  });

  it("reszta jest w bloku <details>, domyślnie zwiniętym", () => {
    const tag = html.match(/<details\b[^>]*>/)?.[0] ?? "";
    expect(tag).not.toMatch(/\sopen/);
    expect(html).toMatch(/<summary\b[^>]*>.*Jak dobrze wypełnić tę część.*Przygotuj, na co patrzą oceniający, wskazówki.*<\/summary>/);
    for (const title of ["Przygotuj", "Na co patrzą oceniający", "Wskazówki"]) expect(html).toContain(`>${title}</h3>`);
    for (const item of [...guide.prepare, ...guide.reviewers, ...guide.tips]) expect(html).toContain(item);
  });

  it("bez list pokazuje sam wstęp", () => {
    const only = renderToStaticMarkup(createElement(StepHeader, { title: "Krok", guide: { intro: "Sam wstęp." }, kind: "section" }));
    expect(only).toContain("Sam wstęp.");
    expect(only).not.toContain("<details");
  });

  it("podsumowanie ma własne nazwy grup", () => {
    const summary = renderToStaticMarkup(createElement(StepHeader, { title: "Podsumowanie", guide, kind: "summary" }));
    expect(summary).toContain("Jak sprawdzić wniosek przed złożeniem");
    for (const title of ["Co sprawdzić", "Jak przebiega ocena", "Najczęstsze braki"]) expect(summary).toContain(`>${title}</h3>`);
  });
});
