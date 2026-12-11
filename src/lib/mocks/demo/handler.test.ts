import { describe, expect, it } from "vitest";
import { callDetailSchema } from "@/lib/schemas/call";
import { companySchema } from "@/lib/schemas/company";
import { preferencesSchema } from "@/lib/schemas/preferences";
import { definitionFor, isGeneric } from "@/lib/application/match";
import { demoCalls, demoCompany, demoPreferences } from "./data";
import { createDemoState, handleDemo, type DemoState } from "./handler";

function call(state: DemoState, method: string, path: string, body?: unknown) {
  const url = new URL(path, "http://demo");
  return handleDemo(state, {
    method,
    path: url.pathname.split("/").filter(Boolean),
    query: url.searchParams,
    body,
  });
}

function loggedIn() {
  const state = createDemoState();
  call(state, "POST", "/users/login", { email: "demo@example.com", password: "haslo1234" });
  return state;
}

describe("dane demo", () => {
  it.each(demoCalls.map((c) => [c.id, c] as const))("%s przechodzi schemat naboru", (_, c) => {
    expect(callDetailSchema.safeParse(c).error?.issues ?? []).toEqual([]);
  });

  it("zawiera tylko otwarte nabory z terminem po 11.12.2026", () => {
    for (const c of demoCalls) {
      expect(c.status).toBe("open");
      expect(c.deadline > "2026-12-11").toBe(true);
    }
  });

  it("pokazuje dedykowane wnioski i szablon ogólny", () => {
    const ids = demoCalls.map((c) => definitionFor(c).id);
    expect(ids).toEqual(expect.arrayContaining(["smart", "eic-accelerator", "photonqboost"]));
    expect(demoCalls.filter((c) => isGeneric(definitionFor(c)))).toHaveLength(2);
  });

  it("profil firmy i preferencje przechodzą schematy formularzy", () => {
    expect(companySchema.safeParse(demoCompany).success).toBe(true);
    expect(preferencesSchema.safeParse(demoPreferences).success).toBe(true);
  });
});

describe("handleDemo", () => {
  it("logowanie i sesja", () => {
    const state = createDemoState();
    expect(call(state, "GET", "/users/me").status).toBe(401);
    expect(call(state, "POST", "/users/login", { email: "demo@example.com", password: "krotkie" }).status).toBe(401);
    expect(call(state, "POST", "/users/login", { email: "demo@example.com", password: "haslo1234" }).status).toBe(200);
    expect(call(state, "GET", "/users/me")).toEqual({ status: 200, json: { id: "demo-user", email: "demo@example.com", role: "USER" } });
    expect(call(state, "POST", "/users/logout").status).toBe(204);
    expect(call(state, "GET", "/users/me").status).toBe(401);
  });

  it("bez sesji dane są niedostępne, health działa", () => {
    const state = createDemoState();
    expect(call(state, "GET", "/calls").status).toBe(401);
    expect(call(state, "GET", "/health").status).toBe(200);
  });

  it("lista naborów z filtrem i stronami", () => {
    const state = loggedIn();
    const page = call(state, "GET", "/calls?q=smart&page=1&perPage=20").json as { data: { id: string }[]; total: number; lastPage: number };
    expect(page.data.map((c) => c.id)).toEqual(["demo-smart"]);
    expect(page).toMatchObject({ total: 1, lastPage: 1 });
    const all = call(state, "GET", "/calls?perPage=2").json as { data: unknown[]; total: number; lastPage: number };
    expect(all).toMatchObject({ total: demoCalls.length, lastPage: Math.ceil(demoCalls.length / 2) });
    expect(all.data).toHaveLength(2);
  });

  it("szczegóły naboru i 404", () => {
    const state = loggedIn();
    expect(call(state, "GET", "/calls/demo-smart").status).toBe(200);
    expect(call(state, "GET", "/calls/nie-ma").status).toBe(404);
  });

  it("shortlista", () => {
    const state = loggedIn();
    expect(call(state, "PUT", "/shortlist/demo-smart", { starred: true }).status).toBe(200);
    expect(call(state, "GET", "/shortlist").json).toEqual([
      expect.objectContaining({ callId: "demo-smart", starred: true, status: "SAVED" }),
    ]);
    call(state, "DELETE", "/shortlist/demo-smart");
    expect(call(state, "GET", "/shortlist").json).toEqual([]);
  });

  it("profil firmy i preferencje", () => {
    const state = loggedIn();
    expect(call(state, "GET", "/companies/me").json).toMatchObject({ name: demoCompany.name, sizeCategory: "SMALL" });
    expect(call(state, "GET", "/preferences/me").json).toEqual(demoPreferences);
    call(state, "DELETE", "/companies/me");
    expect(call(state, "GET", "/companies/me").status).toBe(404);
    const saved = call(state, "PUT", "/preferences/me", { ...demoPreferences, projectDescription: "Nowy" });
    expect(saved.json).toMatchObject({ projectDescription: "Nowy" });
  });

  it("nieznana ścieżka", () => {
    expect(call(loggedIn(), "GET", "/nie-ma").status).toBe(404);
  });
});
