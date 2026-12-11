import { describe, expect, it } from "vitest";
import { definition, emptyDraft } from "./fixtures/context";
import { draftToHtml } from "./export";

const now = new Date(2026, 11, 11, 12, 41);

describe("draftToHtml", () => {
  const draft = emptyDraft({
    call: { title: "Ścieżka SMART", institution: "PARP", deadline: "2026-12-29T16:00:00", url: "https://example.com" },
    answers: { title: "<script>alert(1)</script>", shortDescription: "Linia 1\nLinia 2" },
  });
  const html = draftToHtml(definition, draft, now);

  it("jest samodzielnym dokumentem po polsku", () => {
    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain('<html lang="pl">');
    expect(html).toContain("Ścieżka SMART");
    expect(html).toContain("29.12.2026, 16:00");
    expect(html).toContain("11.12.2026, 12:41");
  });

  it("escapuje odpowiedzi", () => {
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  it("oznacza puste pola", () => {
    expect(html).toContain("— brak —");
  });

  it("zachowuje podziały wierszy", () => {
    expect(html).toContain("Linia 1<br>Linia 2");
  });
});
