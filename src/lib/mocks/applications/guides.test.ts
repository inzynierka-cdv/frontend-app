import { describe, expect, it } from "vitest";
import { guideGroups } from "@/lib/application/guide";
import type { ApplicationDefinition, StepGuide } from "@/lib/schemas/application";
import { applicationDefinitions, genericDefinition } from "./index";

const all = [...applicationDefinitions, genericDefinition];
const each = all.map((d) => [d.id, d] as const);
const texts = (guide: Partial<StepGuide>) => [guide.intro ?? "", ...(guide.prepare ?? []), ...(guide.reviewers ?? []), ...(guide.tips ?? [])];
const guides = (d: ApplicationDefinition) => [...d.sections, d.summary ?? {}, d.submit ?? {}];

describe("opisy kroków w definicjach", () => {
  it.each(each)("%s ma wstęp i co najmniej jedną grupę w każdym kroku formularza", (_, d) => {
    for (const section of d.sections) {
      expect(section.intro, section.id).toBeTruthy();
      expect(guideGroups(section, "section").length, section.id).toBeGreaterThan(0);
    }
  });

  it.each(each)("%s ma opis podsumowania i ekranu złożenia", (_, d) => {
    expect(d.summary?.intro).toBeTruthy();
    expect(d.submit?.intro).toBeTruthy();
    expect(d.summary?.prepare?.length).toBeGreaterThan(0);
    expect(d.submit?.prepare?.length).toBeGreaterThan(0);
  });

  it.each(each)("%s ma najwyżej 4 wskazówki na krok", (_, d) => {
    for (const section of d.sections) expect(section.tips?.length ?? 0, section.id).toBeLessThanOrEqual(4);
  });

  it.each(each)("%s nie przepisuje treści tooltipów „Co ocenia komisja”", (_, d) => {
    const all = guides(d).flatMap(texts);
    for (const criterion of d.criteria) {
      for (const text of all) expect(text).not.toContain(criterion.description);
    }
  });

  it.each(each)("%s nie zostawia znaczników źródeł ani pustych punktów", (_, d) => {
    for (const text of guides(d).flatMap(texts).filter(Boolean)) {
      expect(text).not.toMatch(/\[(R|N9|def|ogólne|hint|polecenie)\b/);
      expect(text.trim()).toBe(text);
      expect(text).toMatch(/[.?!)]$/);
    }
  });

  it("wnioskodawca zawsze mówi o KRS/CEIDG, oświadczeniu MŚP i danych do dopisania", () => {
    for (const d of all) {
      const applicant = texts(d.sections[0]).join(" ");
      expect(applicant).toContain("KRS albo CEIDG");
      expect(applicant).toContain("ponad 25%");
      expect(applicant).toContain("telefon osoby do kontaktu");
    }
  });

  it("dopiski o brakujących danych zależą od systemu", () => {
    const applicant = (id: string) => texts(all.find((d) => d.id === id)!.sections[0]).join(" ");
    expect(applicant("smart")).toContain("PKD w dwóch wersjach – 2007 i 2025");
    expect(applicant("fepz-cyfryzacja")).toContain("powiat i gminę");
    expect(applicant("fepz-cyfryzacja")).not.toContain("PKD w dwóch wersjach");
    expect(applicant("eic-accelerator")).not.toContain("powiat");
    expect(applicant("generic")).toContain("Sprawdź w regulaminie naboru");
  });

  it("ekran złożenia ma wskazówkę o czasie przed terminem, a F&T podaje 48 godzin z podręcznika portalu", () => {
    for (const d of all) expect(d.submit?.tips?.at(-1)).toMatch(/ostatni dzień|48 godzin|kolejność/);
    expect(all.find((d) => d.id === "eic-accelerator")!.submit?.tips).toContain(
      "Podręcznik portalu F&T zaleca składanie wniosku co najmniej 48 godzin przed zamknięciem naboru.",
    );
    expect(all.find((d) => d.id === "smart")!.submit?.tips?.at(-1)).toContain("Nie zostawiaj wysyłki na ostatni dzień naboru.");
  });

  it("podsumowanie przypomina o efekcie zachęty tylko tam, gdzie nabór go wymaga", () => {
    for (const d of all) {
      const mentions = (d.summary?.prepare ?? []).some((t) => t.includes("przed złożeniem wniosku"));
      expect(mentions, d.id).toBe(d.eligibility.incentiveEffect);
    }
  });

  it("szablon ogólny odsyła do regulaminu naboru", () => {
    const text = guides(genericDefinition).flatMap(texts).join(" ");
    expect(text).toContain("w regulaminie naboru");
  });
});
