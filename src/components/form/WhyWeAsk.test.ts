import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Field from "./Field";
import { WhyButton, WhyPanel, whyAttributes } from "./WhyWeAsk";

const noop = () => {};

type ControlProps = { id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean };
const Control = (props: ControlProps) => createElement("input", props);
type FieldProps = Parameters<typeof Field>[0];

function attr(html: string, tag: string, name: string): string | null {
  const element = html.match(new RegExp(`<${tag}\\b[^>]*>`))?.[0] ?? "";
  const value = element.match(new RegExp(`\\s${name}="([^"]*)"`));
  if (value) return value[1];
  return new RegExp(`\\s${name}(\\s|>|/)`).test(element) ? "" : null;
}

describe("whyAttributes", () => {
  it("przełącza przycisk i panel w obie strony: zamknięty → otwarty → zamknięty → otwarty", () => {
    const states = [false, true, false, true].map((open) => whyAttributes(open, "why-1"));
    expect(states.map((s) => s.button["aria-expanded"])).toEqual([false, true, false, true]);
    expect(states.map((s) => s.panel.hidden)).toEqual([true, false, true, false]);
    for (const s of states) {
      expect(s.button["aria-controls"]).toBe("why-1");
      expect(s.panel.id).toBe("why-1");
    }
  });
});

describe("WhyButton", () => {
  const render = (open: boolean) =>
    renderToStaticMarkup(createElement(WhyButton, { subject: "Zatrudnienie", open, panelId: "p1", onToggle: noop }));

  it("pokazuje stan aria-expanded w obie strony", () => {
    expect([false, true, false, true].map((open) => attr(render(open), "button", "aria-expanded"))).toEqual([
      "false",
      "true",
      "false",
      "true",
    ]);
  });

  it("jest zwykłym przyciskiem wskazującym panel, z nazwą z tekstu, a nie z aria-label", () => {
    const html = render(false);
    expect(attr(html, "button", "type")).toBe("button");
    expect(attr(html, "button", "aria-controls")).toBe("p1");
    expect(attr(html, "button", "aria-label")).toBeNull();
    expect(html).toContain("Dlaczego pytamy: Zatrudnienie");
  });
});

describe("WhyPanel", () => {
  const render = (open: boolean) =>
    renderToStaticMarkup(createElement(WhyPanel, { id: "p1", open } as Parameters<typeof WhyPanel>[0], "Bo tak liczymy wielkość."));

  it("jest ukryty, gdy zamknięty, i widoczny, gdy otwarty – w obie strony", () => {
    expect([false, true, false, true].map((open) => attr(render(open), "p", "hidden") !== null)).toEqual([
      true,
      false,
      true,
      false,
    ]);
    expect(attr(render(true), "p", "id")).toBe("p1");
    expect(render(true)).toContain("Bo tak liczymy wielkość.");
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

  it("etykieta nadal wskazuje pole, a przycisk nie jest jej częścią", () => {
    const inputId = attr(html, "input", "id");
    expect(inputId).toBeTruthy();
    expect(attr(html, "label", "for")).toBe(inputId);
    const label = html.match(/<label\b[^>]*>(.*?)<\/label>/)?.[1];
    expect(label).toBe("Zatrudnienie");
  });

  it("przycisk steruje panelem, który na starcie jest zamknięty", () => {
    const panelId = attr(html, "button", "aria-controls");
    expect(panelId).toBeTruthy();
    expect(attr(html, "button", "aria-expanded")).toBe("false");
    expect(html).toContain(`id="${panelId}" hidden=""`);
    expect(html).toContain("Od liczby pracowników zależy wielkość.");
  });

  it("zachowuje podpowiedź opisującą pole", () => {
    const describedBy = attr(html, "input", "aria-describedby") ?? "";
    expect(html).toContain(`id="${describedBy}"`);
    expect(html).toContain("Etaty, średnio w roku");
  });
});

describe("Field bez why", () => {
  it("nie renderuje przycisku ani panelu", () => {
    const html = renderToStaticMarkup(createElement(Field, { label: "Nazwa" } as FieldProps, createElement(Control)));
    expect(html).not.toContain("<button");
    expect(html).not.toContain("Dlaczego pytamy");
  });
});
