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

  it("wypisuje załączniki jako zwykłą listę do przygotowania", () => {
    const def = {
      ...definition,
      submission: { system: "LSI PARP", url: null },
      attachments: [
        { id: "plan", name: "Model <finansowy>", required: true, accept: [".xlsx"], maxSizeMb: 10, note: "w 10 dni od zakwalifikowania" },
        { id: "extra", name: "Referencje", required: false, pages: 3 },
      ],
    };
    const html = draftToHtml(def, emptyDraft(), new Date("2026-12-11T12:00:00.000Z"));
    expect(html).toContain("<h2>Do przygotowania</h2>");
    expect(html).toContain("<li>Model &lt;finansowy&gt; · wymagany · XLSX, do 10 MB · w 10 dni od zakwalifikowania</li>");
    expect(html).toContain("<li>Referencje · nieobowiązkowy · maks. 3 strony</li>");
    expect(html).toContain("Pliki dodajesz w LSI PARP przy składaniu wniosku.");
    expect(html).not.toMatch(/☑|☐|nie dodano/);
  });

  it("bez załączników nie ma listy do przygotowania", () => {
    expect(draftToHtml({ ...definition, attachments: [] }, emptyDraft(), new Date())).not.toContain("Do przygotowania");
  });
});
