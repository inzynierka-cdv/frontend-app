import { describe, expect, it } from "vitest";
import { definitionFor, extractCallNumbers, isGeneric, submissionFor } from "./match";

const call = (title: string, extra: Partial<{ institution: string; measure: string | null; description: string | null }> = {}) => ({
  title,
  institution: "PARP",
  measure: null,
  description: null,
  ...extra,
});

describe("extractCallNumbers", () => {
  it("wyciąga numery naborów niezależnie od wielkości liter", () => {
    expect(extractCallNumbers("Nabór FENG.01.01-IP.02-003/26 oraz fepz.01.06-iz.00-001/25")).toEqual([
      "FENG.01.01-IP.02-003/26",
      "FEPZ.01.06-IZ.00-001/25",
    ]);
    expect(extractCallNumbers("bez numeru")).toEqual([]);
  });
});

describe("definitionFor", () => {
  it("po numerze w tytule", () => {
    expect(definitionFor(call("Ścieżka SMART FENG.01.01-IP.02-003/26")).id).toBe("smart");
  });

  it("po numerze w działaniu", () => {
    expect(definitionFor(call("Cyfryzacja", { measure: "fepz.01.06-iz.00-001/25" })).id).toBe("fepz-cyfryzacja");
  });

  it("po numerze w opisie", () => {
    expect(definitionFor(call("Nabór", { description: "Numer naboru: FEPW.01.01-IP.01-001/26" })).id).toBe("platformy-startowe");
  });

  it("po fragmencie tytułu, bez polskich znaków i wielkości liter", () => {
    expect(definitionFor(call("SCIEZKA smart – projekty B+R")).id).toBe("smart");
    expect(definitionFor(call("EIC Accelerator 2027", { institution: "EISMEA" })).id).toBe("eic-accelerator");
  });

  it("numer ma pierwszeństwo przed tytułem", () => {
    expect(definitionFor(call("Ścieżka SMART", { measure: "FEPZ.01.06-IZ.00-001/25" })).id).toBe("fepz-cyfryzacja");
  });

  it("nieznany nabór dostaje szablon ogólny", () => {
    const def = definitionFor(call("Bon na innowacje"));
    expect(isGeneric(def)).toBe(true);
  });
});

describe("submissionFor", () => {
  it("bierze adres naboru, gdy definicja nie ma własnego", () => {
    const generic = definitionFor(call("Bon"));
    expect(submissionFor(generic, { url: "https://example.com/nabor" })).toEqual({
      system: "system instytucji",
      url: "https://example.com/nabor",
    });
    const smart = definitionFor(call("FENG.01.01-IP.02-003/26"));
    expect(submissionFor(smart, { url: "https://example.com" }).url).toBe("https://lsi.parp.gov.pl");
  });
});
