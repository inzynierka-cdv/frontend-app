import { describe, expect, it } from "vitest";
import { deadlineInfo, formatDeadlineDate } from "./deadline";

const now = new Date(2026, 11, 11, 12, 0);

describe("deadlineInfo", () => {
  it.each([
    ["2026-12-11", 0, "danger", "ostatni dzień"],
    ["2026-12-12", 1, "warning", "został 1 dzień"],
    ["2026-12-10", -1, "danger", "po terminie"],
    ["2026-12-29T16:00:00", 18, "neutral", "zostało 18 dni"],
    ["2026-12-13", 2, "warning", "zostały 2 dni"],
    ["2026-12-25", 14, "warning", "zostało 14 dni"],
    ["2027-01-10", 30, "neutral", "zostało 30 dni"],
  ])("%s", (deadline, daysLeft, tone, label) => {
    expect(deadlineInfo(deadline, now)).toEqual({ daysLeft, tone, label });
  });

  it("brak terminu", () => {
    expect(deadlineInfo(null, now)).toEqual({ daysLeft: null, tone: "neutral", label: "termin nieokreślony" });
  });

  it("niepoprawna data jak brak terminu", () => {
    expect(deadlineInfo("wkrótce", now).daysLeft).toBeNull();
  });
});

describe("formatDeadlineDate", () => {
  it("z godziną i bez", () => {
    expect(formatDeadlineDate("2026-12-29T16:00:00")).toBe("29.12.2026, 16:00");
    expect(formatDeadlineDate("2026-12-29")).toBe("29.12.2026");
  });
});
