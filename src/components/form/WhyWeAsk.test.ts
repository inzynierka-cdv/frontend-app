import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Field from "./Field";
import WhyWeAsk, { WHY_DELAY_MS } from "./WhyWeAsk";

type ControlProps = { id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean };
const Control = (props: ControlProps) => createElement("input", props);
type FieldProps = Parameters<typeof Field>[0];

function attr(html: string, tag: string, name: string): string | null {
  const element = html.match(new RegExp(`<${tag}\\b[^>]*>`))?.[0] ?? "";
  const value = element.match(new RegExp(`\\s${name}="([^"]*)"`));
  if (value) return value[1];
  return new RegExp(`\\s${name}(\\s|>|/)`).test(element) ? "" : null;
}

function tooltip(html: string) {
  const match = html.match(/<span\b([^>]*\brole="tooltip"[^>]*)>(.*?)<span aria-hidden="true"/);
  if (!match) return null;
  return {
    id: match[1].match(/\bid="([^"]*)"/)?.[1],
    hidden: /\shidden=""/.test(match[1]),
    text: match[2],
  };
}

describe("WhyWeAsk", () => {
  const html = renderToStaticMarkup(
    createElement(WhyWeAsk, { subject: "Zatrudnienie" } as Parameters<typeof WhyWeAsk>[0], "Bo tak liczymy wielkość."),
  );

  it("pokazuje dymek po 1 s najechania", () => {
    expect(WHY_DELAY_MS).toBe(1000);
  });

  it("jest zwykłym przyciskiem z nazwą z tekstu, a nie z aria-label", () => {
    expect(attr(html, "button", "type")).toBe("button");
    expect(attr(html, "button", "aria-label")).toBeNull();
    const button = html.match(/<button\b[^>]*>(.*?)<\/button>/)?.[1] ?? "";
    expect(button).toContain("Dlaczego pytamy: Zatrudnienie");
    expect(button).not.toContain("Bo tak liczymy wielkość.");
  });

  it("opisuje przycisk ukrytym na starcie dymkiem role=tooltip z tekstem przypisu", () => {
    const bubble = tooltip(html);
    expect(bubble).not.toBeNull();
    expect(bubble!.id).toBeTruthy();
    expect(attr(html, "button", "aria-describedby")).toBe(bubble!.id);
    expect(bubble!.hidden).toBe(true);
    expect(bubble!.text).toBe("Bo tak liczymy wielkość.");
  });

  it("nie jest już przełącznikiem rozwijanego panelu", () => {
    expect(attr(html, "button", "aria-expanded")).toBeNull();
    expect(attr(html, "button", "aria-controls")).toBeNull();
  });
});

describe("Field z przypisem why", () => {
  const html = renderToStaticMarkup(
    createElement(
      Field,
      {
        label: "Zatrudnienie",
        hint: "Etaty, średnio w roku",
        why: "Od liczby pracowników zależy wielkość.",
      } as FieldProps,
      createElement(Control),
    ),
  );

  it("etykieta nadal wskazuje pole, a przycisk ani dymek nie są jej częścią", () => {
    const inputId = attr(html, "input", "id");
    expect(inputId).toBeTruthy();
    expect(attr(html, "label", "for")).toBe(inputId);
    const label = html.match(/<label\b[^>]*>(.*?)<\/label>/)?.[1];
    expect(label).toBe("Zatrudnienie");
  });

  it("przycisk jest opisany dymkiem z tekstem przypisu, ukrytym na starcie", () => {
    const bubble = tooltip(html);
    expect(attr(html, "button", "aria-describedby")).toBe(bubble?.id);
    expect(bubble?.hidden).toBe(true);
    expect(bubble?.text).toBe("Od liczby pracowników zależy wielkość.");
  });

  it("pole opisuje tylko podpowiedź, nie przypis", () => {
    const describedBy = attr(html, "input", "aria-describedby") ?? "";
    expect(describedBy).not.toBe(tooltip(html)?.id);
    expect(html).toContain(`id="${describedBy}"`);
    expect(html).toContain("Etaty, średnio w roku");
  });
});

describe("Field bez why", () => {
  it("nie renderuje przycisku ani dymka", () => {
    const html = renderToStaticMarkup(createElement(Field, { label: "Nazwa" } as FieldProps, createElement(Control)));
    expect(html).not.toContain("<button");
    expect(html).not.toContain('role="tooltip"');
    expect(html).not.toContain("Dlaczego pytamy");
  });
});
