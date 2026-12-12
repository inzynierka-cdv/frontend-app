import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WHY_DELAY_MS } from "@/components/form/WhyWeAsk";
import type { ApplicationField as FieldDefinition, Criterion } from "@/lib/schemas/application";
import ApplicationField from "./ApplicationField";
import CriterionTooltip from "./CriterionTooltip";

const criterion: Criterion = {
  id: "innowacyjnosc",
  name: "Innowacyjność przedmiotu wdrożenia",
  scoring: "0–5 pkt, min. 3",
  description: "Czy produkt jest nowy co najmniej w skali Polski.",
  caveat: "Kryteria naboru wdrożeniowego N9.",
};
const source = "Źródło: Regulamin wyboru projektów";

function attr(html: string, tag: string, name: string): string | null {
  const element = html.match(new RegExp(`<${tag}\\b[^>]*>`))?.[0] ?? "";
  const value = element.match(new RegExp(`\\s${name}="([^"]*)"`));
  if (value) return value[1];
  return new RegExp(`\\s${name}(\\s|>|/)`).test(element) ? "" : null;
}

function bubble(html: string) {
  const match = html.match(/<span\b([^>]*\brole="tooltip"[^>]*)>(.*?)<span aria-hidden="true"/);
  if (!match) return null;
  return { id: match[1].match(/\bid="([^"]*)"/)?.[1], hidden: /\shidden=""/.test(match[1]), html: match[2] };
}

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("CriterionTooltip", () => {
  const html = renderToStaticMarkup(createElement(CriterionTooltip, { criterion, source }));

  it("otwiera się po najechaniu z tym samym opóźnieniem co przypisy (1 s)", () => {
    const element = CriterionTooltip({ criterion, source }) as ReactElement<{ delay?: number }>;
    expect(element.props.delay).toBe(WHY_DELAY_MS);
    expect(WHY_DELAY_MS).toBe(1000);
  });

  it("jest przyciskiem „Co ocenia komisja”, a nie przełącznikiem panelu", () => {
    expect(attr(html, "button", "type")).toBe("button");
    expect(text(html.match(/<button\b[^>]*>(.*?)<\/button>/)?.[1] ?? "")).toBe("Co ocenia komisja");
    expect(attr(html, "button", "aria-expanded")).toBeNull();
    expect(attr(html, "button", "aria-controls")).toBeNull();
  });

  it("opisuje przycisk ukrytym na starcie dymkiem z nazwą, punktacją, opisem i źródłem", () => {
    const tip = bubble(html);
    expect(tip).not.toBeNull();
    expect(attr(html, "button", "aria-describedby")).toBe(tip!.id);
    expect(tip!.hidden).toBe(true);
    expect(text(tip!.html)).toBe(
      "Innowacyjność przedmiotu wdrożenia 0–5 pkt, min. 3 Czy produkt jest nowy co najmniej w skali Polski. Źródło: Regulamin wyboru projektów",
    );
  });

  it("w dymku nie ma elementów blokowych, bo leży w <span>", () => {
    expect(bubble(html)!.html).not.toMatch(/<(p|div|ul|ol)\b/);
  });

  it("strzałka celuje w ikonę: data-tooltip-anchor otacza samą ikonę", () => {
    const anchor = html.match(/<span\b[^>]*data-tooltip-anchor[^>]*>(.*?)<\/span>/)?.[1] ?? "";
    expect(anchor).toMatch(/^<svg\b/);
    expect(anchor).not.toContain("Co ocenia komisja");
  });

  it("bez źródła pokazuje resztę treści", () => {
    const tip = bubble(renderToStaticMarkup(createElement(CriterionTooltip, { criterion, source: null })));
    expect(text(tip!.html)).not.toContain("Źródło");
    expect(text(tip!.html)).toContain(criterion.description);
  });
});

describe("ApplicationField z kryterium", () => {
  const field: FieldDefinition = { id: "shortDescription", type: "textarea", label: "Krótki opis projektu", required: true };
  const render = (withCriterion: boolean) =>
    renderToStaticMarkup(
      createElement(ApplicationField, {
        field: { ...field, criterion: withCriterion ? criterion.id : undefined },
        answers: {},
        criterion: withCriterion ? criterion : undefined,
        criterionSource: withCriterion ? source : null,
        prefill: null,
        onChange: () => {},
        onRestore: () => {},
      }),
    );

  it("pokazuje opis kryterium tylko w dymku, bez rozwijanego bloku pod polem", () => {
    const html = render(true);
    const tip = bubble(html)!;
    expect(html.split(criterion.description)).toHaveLength(2);
    expect(tip.html).toContain(criterion.description);
    expect(html).not.toContain("aria-expanded");
  });

  it("pole bez kryterium nie ma przycisku ani dymka", () => {
    const html = render(false);
    expect(html).not.toContain("Co ocenia komisja");
    expect(html).not.toContain('role="tooltip"');
  });
});
