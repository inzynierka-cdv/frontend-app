import type { CompanyProfile, CompanyRegistryMeta } from "@/api/clients/companies";
import type { CompanyInput } from "@/lib/schemas/company";
import { estimateSize } from "@/lib/companySize";
import type { CallPage } from "@/lib/schemas/call";
import type { Preferences } from "@/lib/schemas/preferences";
import type { ShortlistItem } from "@/lib/schemas/shortlist";
import { demoCalls, demoCompany, demoPreferences } from "./data";

export type DemoState = {
  session: string | null;
  shortlist: ShortlistItem[];
  company: CompanyProfile | null;
  preferences: Preferences | null;
};

export type DemoRequest = { method: string; path: string[]; query: URLSearchParams; body: unknown };
export type DemoResponse = { status: number; json?: unknown };

export function createDemoState(): DemoState {
  return { session: null, shortlist: [], company: { ...demoCompany }, preferences: { ...demoPreferences } };
}

const ok = (json: unknown): DemoResponse => ({ status: 200, json });
const noContent: DemoResponse = { status: 204 };
const notFound: DemoResponse = { status: 404, json: { detail: "Brak w trybie demo" } };
const unauthorized: DemoResponse = { status: 401, json: { detail: "Zaloguj się" } };

const normalize = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

function listCalls(query: URLSearchParams): CallPage {
  const q = normalize(query.get("q") ?? "");
  const region = query.get("region");
  const supportForm = query.get("supportForm");
  const eligibility = query.get("eligibility");
  const page = Math.max(1, Number(query.get("page") ?? 1));
  const perPage = Math.max(1, Number(query.get("perPage") ?? 20));

  const matching = demoCalls.filter(
    (c) =>
      (!q || normalize(c.title).includes(q)) &&
      (!region || !c.regions || c.regions.includes(region)) &&
      (!supportForm || c.supportForm === supportForm) &&
      (!eligibility || c.eligibility === eligibility),
  );
  return {
    data: matching.slice((page - 1) * perPage, page * perPage),
    page,
    perPage,
    total: matching.length,
    lastPage: Math.max(1, Math.ceil(matching.length / perPage)),
  };
}

function users(state: DemoState, req: DemoRequest): DemoResponse {
  const [, action] = req.path;
  const body = (req.body ?? {}) as { email?: string; password?: string };
  if (req.method === "POST" && (action === "login" || action === "register")) {
    if (!body.email || !body.password || body.password.length < 8) return unauthorized;
    state.session = body.email;
    return ok({ id: "demo-user", email: body.email, role: "USER" });
  }
  if (req.method === "POST" && action === "logout") {
    state.session = null;
    return noContent;
  }
  if (req.method === "GET" && action === "me") {
    return state.session ? ok({ id: "demo-user", email: state.session, role: "USER" }) : unauthorized;
  }
  return notFound;
}

function shortlist(state: DemoState, req: DemoRequest): DemoResponse {
  const callId = req.path[1];
  if (req.method === "GET" && !callId) return ok(state.shortlist);
  if (req.method === "PUT" && callId) {
    const current = state.shortlist.find((i) => i.callId === callId);
    const next: ShortlistItem = {
      callId,
      status: "SAVED",
      starred: false,
      ...current,
      ...(req.body as Partial<ShortlistItem>),
      updatedAt: new Date().toISOString(),
    };
    state.shortlist = [...state.shortlist.filter((i) => i.callId !== callId), next];
    return ok(next);
  }
  if (req.method === "DELETE" && callId) {
    state.shortlist = state.shortlist.filter((i) => i.callId !== callId);
    return noContent;
  }
  return notFound;
}

function companies(state: DemoState, req: DemoRequest): DemoResponse {
  if (req.path[1] !== "me") return notFound;
  if (req.method === "GET") return state.company ? ok(state.company) : notFound;
  if (req.method === "DELETE") {
    state.company = null;
    return noContent;
  }
  if (req.method === "PUT") {
    const body = req.body as CompanyInput & Partial<CompanyRegistryMeta>;
    state.company = {
      status: null,
      vatStatus: null,
      sources: [],
      fetchedAt: null,
      ...body,
      sizeCategory: estimateSize(body.employees, body.turnoverEur, body.balanceSheetEur),
    };
    return ok(state.company);
  }
  return notFound;
}

function preferences(state: DemoState, req: DemoRequest): DemoResponse {
  if (req.path[1] !== "me") return notFound;
  if (req.method === "GET") return state.preferences ? ok(state.preferences) : notFound;
  if (req.method === "PUT") {
    state.preferences = req.body as Preferences;
    return ok(state.preferences);
  }
  return notFound;
}

export function handleDemo(state: DemoState, req: DemoRequest): DemoResponse {
  const [resource, id] = req.path;
  if (resource === "health") return ok({ status: "ok" });
  if (resource === "users") return users(state, req);
  if (!state.session) return unauthorized;

  if (resource === "calls" && req.method === "GET") {
    if (!id) return ok(listCalls(req.query));
    const found = demoCalls.find((c) => c.id === decodeURIComponent(id));
    return found ? ok(found) : notFound;
  }
  if (resource === "shortlist") return shortlist(state, req);
  if (resource === "companies") return companies(state, req);
  if (resource === "preferences") return preferences(state, req);
  return notFound;
}
