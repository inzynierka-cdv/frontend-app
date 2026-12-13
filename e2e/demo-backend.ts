import type { Page } from "@playwright/test";
import calls from "./fixtures/calls.json";
import company from "./fixtures/company.json";
import preferences from "./fixtures/preferences.json";

const cors = {
  "Access-Control-Allow-Origin": "http://localhost:3000",
  "Access-Control-Allow-Credentials": "true",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

export async function mockBackend(page: Page, { loggedIn = true } = {}) {
  const failing = new Set<string>();
  const user = { id: "demo-user", email: "demo@example.com", role: "USER" };
  const shortlist = new Map<string, object>();
  const responses: Record<string, unknown> = { users: user, companies: company, preferences };

  await page.route("http://localhost:8080/**", (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const url = new URL(request.url());
    const [resource, id] = url.pathname.split("/").filter(Boolean);
    if (!loggedIn) return route.fulfill({ status: 401, headers: cors, json: { detail: "Zaloguj się" } });
    if (failing.has(resource)) return route.fulfill({ status: 503, headers: cors, json: { detail: "Service Unavailable" } });
    if (resource === "calls") {
      if (id) {
        const call = calls.data.find((c) => c.id === decodeURIComponent(id));
        return route.fulfill(call ? { headers: cors, json: call } : { status: 404, headers: cors, json: {} });
      }
      // Only the search box filters here; the backend filters by region, PKD etc. as well
      const q = (url.searchParams.get("q") ?? "").toLowerCase();
      const data = calls.data.filter((c) => c.title.toLowerCase().includes(q));
      return route.fulfill({ headers: cors, json: { ...calls, data, total: data.length } });
    }
    if (resource === "shortlist" && request.method() === "PUT") {
      const item = { callId: id, status: "SAVED", starred: false, ...shortlist.get(id), ...request.postDataJSON(), updatedAt: new Date().toISOString() };
      shortlist.set(id, item);
      return route.fulfill({ headers: cors, json: item });
    }
    const json = resource === "shortlist" ? [...shortlist.values()] : responses[resource];
    return route.fulfill(json === undefined ? { status: 404, headers: cors, json: {} } : { headers: cors, json });
  });

  return { failing };
}
