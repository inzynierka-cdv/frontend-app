import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PageText from "./PageText";
import { pageBlocks, pageHost, pagePreview } from "./callPage";

const PAGE =
  "Bony na cyfryzację\n\nNabór dla mikro i małych firm.\n\nKto może złożyć wniosek\n\n• mikroprzedsiębiorstwa\n" +
  "• małe przedsiębiorstwa\n\nMinimalna kwota | Maksymalna kwota\n20 000 zł | 200 000 zł";

describe("pageBlocks", () => {
  it("akapity osobno, punkty jako jedna lista, wiersze tabeli w jednym akapicie", () => {
    expect(pageBlocks(PAGE)).toEqual([
      { kind: "text", lines: ["Bony na cyfryzację"] },
      { kind: "text", lines: ["Nabór dla mikro i małych firm."] },
      { kind: "text", lines: ["Kto może złożyć wniosek"] },
      { kind: "list", items: ["mikroprzedsiębiorstwa", "małe przedsiębiorstwa"] },
      { kind: "text", lines: ["Minimalna kwota | Maksymalna kwota", "20 000 zł | 200 000 zł"] },
    ]);
  });
  it("lista rozdzielona pustą linią to nadal jedna lista", () => {
    expect(pageBlocks("• a\n\n• b")).toEqual([{ kind: "list", items: ["a", "b"] }]);
  });
  it("tekst po liście w tym samym akapicie to nowy blok", () => {
    expect(pageBlocks("• a\nkoniec")).toEqual([
      { kind: "list", items: ["a"] },
      { kind: "text", lines: ["koniec"] },
    ]);
  });
});

describe("pagePreview", () => {
  it("krótki tekst w całości", () => {
    expect(pagePreview("abc", 10)).toEqual({ text: "abc", truncated: false });
  });
  it("długi tekst ucięty na granicy akapitu", () => {
    const text = "a".repeat(60) + "\n\n" + "b".repeat(60);
    expect(pagePreview(text, 100)).toEqual({ text: "a".repeat(60), truncated: true });
  });
  it("bez dobrego miejsca na cięcie tnie na limicie", () => {
    expect(pagePreview("x".repeat(50), 20)).toEqual({ text: "x".repeat(20), truncated: true });
  });
});

describe("pageHost", () => {
  it("nazwa hosta bez www", () => {
    expect(pageHost("https://www.funduszeunijne.gov.pl/nabory/x")).toBe("funduszeunijne.gov.pl");
  });
  it("brak lub nie-URL", () => {
    expect(pageHost(null)).toBeNull();
    expect(pageHost("brak strony")).toBeNull();
  });
});

describe("PageText", () => {
  const render = (text: string | null, url: string | null = "https://www.parp.gov.pl/nabor") =>
    renderToStaticMarkup(createElement(PageText, { text, url }));

  it("bez tekstu nic nie pokazuje", () => {
    expect(render(null)).toBe("");
    expect(render("  ")).toBe("");
  });
  it("krótki opis w całości, z listą i źródłem, bez przycisku", () => {
    const html = render(PAGE);
    expect(html).toContain("Opis ze strony naboru");
    expect(html).toContain("<li>małe przedsiębiorstwa</li>");
    expect(html).toContain("parp.gov.pl");
    expect(html).not.toContain("Pokaż cały opis");
  });
  it("długi opis zwinięty z przyciskiem", () => {
    const html = render(`${"Akapit z opisem naboru. ".repeat(40)}\n\n${"Ostatni akapit. ".repeat(60)}`);
    expect(html).toContain("Pokaż cały opis");
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("Ostatni akapit.");
  });
});
