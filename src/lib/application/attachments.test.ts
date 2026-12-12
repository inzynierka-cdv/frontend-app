import { describe, expect, it } from "vitest";
import type { Attachment } from "@/lib/schemas/application";
import { attachmentLimits, inSystem } from "./attachments";

const base: Attachment = { id: "plan", name: "Biznesplan", required: true };

describe("attachmentLimits", () => {
  it("opisuje format i rozmiar z definicji", () => {
    expect(attachmentLimits({ ...base, accept: [".xlsx"], maxSizeMb: 10 })).toBe("XLSX, do 10 MB");
    expect(attachmentLimits({ ...base, accept: [".xlsx", ".xls"] })).toBe("XLSX lub XLS");
    expect(attachmentLimits({ ...base, accept: [".pdf", ".docx", ".xlsx"], maxSizeMb: 2.5 })).toBe("PDF, DOCX lub XLSX, do 2,5 MB");
  });

  it("odmienia limit stron", () => {
    expect(attachmentLimits({ ...base, pages: 1 })).toBe("maks. 1 strona");
    expect(attachmentLimits({ ...base, pages: 3 })).toBe("maks. 3 strony");
    expect(attachmentLimits({ ...base, pages: 10 })).toBe("maks. 10 stron");
    expect(attachmentLimits({ ...base, accept: [".pdf"], pages: 12 })).toBe("PDF, maks. 12 stron");
  });

  it("bez danych w definicji nie zgaduje limitów", () => {
    expect(attachmentLimits(base)).toBeNull();
  });
});

describe("inSystem", () => {
  it("odmienia nazwę systemu po „w”", () => {
    expect(inSystem("LSI PARP")).toBe("LSI PARP");
    expect(inSystem("WOD2021")).toBe("WOD2021");
    expect(inSystem("portal SME Fund")).toBe("portalu SME Fund");
    expect(inSystem("system instytucji")).toBe("systemie instytucji");
  });
});
