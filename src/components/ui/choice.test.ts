import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Checkbox } from "./choice";

const label = "Ktoś ma ponad 25% udziałów w mojej firmie albo moja firma w innej";

function attr(html: string, tag: string, name: string): string | null {
  const element = html.match(new RegExp(`<${tag}\\b[^>]*>`))?.[0] ?? "";
  const value = element.match(new RegExp(`\\s${name}="([^"]*)"`));
  return value ? value[1] : null;
}

describe("Checkbox bez why", () => {
  const html = renderToStaticMarkup(createElement(Checkbox, { label, className: "mt-6" }));

  it("zostaje jedną etykietą obejmującą pole, bez przycisku", () => {
    expect(html.startsWith("<label")).toBe(true);
    expect(attr(html, "label", "class")).toContain("mt-6");
    expect(html).toMatch(/<label\b[^>]*>.*<input[^>]*type="checkbox".*<\/label>$/);
    expect(html).not.toContain("<button");
  });
});

describe("Checkbox z why", () => {
  const html = renderToStaticMarkup(createElement(Checkbox, { label, why: "Bo liczy się wielkość.", className: "mt-6" }));

  it("trzyma przycisk ⓘ poza etykietą", () => {
    const labelHtml = html.match(/<label\b[^>]*>(.*?)<\/label>/)?.[1];
    expect(labelHtml).toBe(label);
    expect(html).toContain("<button");
    expect(html).toContain(`Dlaczego pytamy: ${label}`);
  });

  it("etykieta wskazuje checkbox, a przycisk jest opisany ukrytym dymkiem", () => {
    const inputId = attr(html, "input", "id");
    expect(inputId).toBeTruthy();
    expect(attr(html, "label", "for")).toBe(inputId);
    const tooltipId = attr(html, "button", "aria-describedby");
    expect(tooltipId).toBeTruthy();
    expect(attr(html, "button", "aria-expanded")).toBeNull();
    expect(html).toMatch(new RegExp(`<span id="${tooltipId}" role="tooltip" hidden=""[^>]*>Bo liczy się wielkość.<`));
  });

  it("checkbox nie jest opisany przypisem", () => {
    expect(attr(html, "input", "aria-describedby")).toBeNull();
  });

  it("przekazuje className na zewnętrzny kontener", () => {
    expect(html.match(/^<div\b[^>]*>/)?.[0]).toContain("mt-6");
  });
});
