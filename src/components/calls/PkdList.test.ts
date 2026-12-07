import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PkdList from "./PkdList";

const codes = Array.from({ length: 25 }, (_, i) => `10.${String(i + 10)}.Z`);
const render = (value: string[] | null) => renderToStaticMarkup(createElement(PkdList, { codes: value }));

describe("PkdList", () => {
  it("bez ograniczeń branżowych", () => {
    expect(render(null)).toBe("wszystkie");
  });
  it("krótka lista w całości, bez przycisku", () => {
    const html = render(codes.slice(0, 6));
    expect(html).toContain("10.15.Z");
    expect(html).not.toContain("<button");
  });
  it("długa lista zwinięta do 6 kodów z licznikiem reszty", () => {
    const html = render(codes);
    expect(html).toContain("10.15.Z");
    expect(html).not.toContain("10.16.Z");
    expect(html).toContain("+19");
    expect(html).toContain('aria-expanded="false"');
  });
});
