import { describe, expect, it } from "vitest";
import { callNumberFor, definitionFor, extractCallNumbers, isGeneric, submissionFor } from "./match";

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

  it("nabór z innym jawnym numerem nie pasuje po tytule", () => {
    expect(isGeneric(definitionFor(call("Ścieżka SMART – projekty B+R", { measure: "FENG.01.01-IP.02-004/26" })))).toBe(true);
    expect(isGeneric(definitionFor(call("Ścieżka SMART FENG.01.01-IP.02-004/26")))).toBe(true);
  });

  it("nieznany nabór dostaje szablon ogólny", () => {
    const def = definitionFor(call("Bon na innowacje"));
    expect(isGeneric(def)).toBe(true);
  });
});

describe("callNumberFor", () => {
  it("bierze numer z naboru, a nie z wzoru", () => {
    const fepz = call("Cyfryzacja", { measure: "fepz.01.06-iz.00-001/25" });
    expect(callNumberFor(fepz, definitionFor(fepz))).toBe("FEPZ.01.06-IZ.00-001/25");
  });

  it("numer z wzoru tylko, gdy nabór nie ma własnego", () => {
    const smart = call("Ścieżka SMART – projekty B+R");
    expect(callNumberFor(smart, definitionFor(smart))).toBe("FENG.01.01-IP.02-003/26");
    const other = call("Bon na innowacje");
    expect(callNumberFor(other, definitionFor(other))).toBeNull();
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
