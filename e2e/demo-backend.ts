import type { Page } from "@playwright/test";
import { createDemoState, handleDemo, type DemoState } from "../src/lib/mocks/demo/handler";

export type DemoBackend = { state: DemoState; down: boolean; failing: Set<string>; closed: Set<string>; callPatch: Map<string, object> };

const cors = {
  "Access-Control-Allow-Origin": "http://localhost:3000",
  "Access-Control-Allow-Credentials": "true",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

export async function mockBackend(
  page: Page,
  options: { loggedIn?: boolean; company?: boolean; preferences?: boolean } = {},
): Promise<DemoBackend> {
  const backend: DemoBackend = { state: createDemoState(), down: false, failing: new Set(), closed: new Set(), callPatch: new Map() };
  if (options.loggedIn ?? true) backend.state.session = "demo@example.com";
  if (options.company === false) backend.state.company = null;
  if (options.preferences === false) backend.state.preferences = null;

  await page.route("http://localhost:8080/**", async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });

    const url = new URL(request.url());
    const path = url.pathname.split("/").filter(Boolean);
    if ((backend.down && path[0] !== "users") || backend.failing.has(path[0])) {
      return route.fulfill({ status: 503, headers: cors, json: { detail: "Service Unavailable" } });
    }

    const result = handleDemo(backend.state, {
      method: request.method(),
      path,
      query: url.searchParams,
      body: request.postData() ? request.postDataJSON() : undefined,
    });
    const callId = path[0] === "calls" && path[1] ? decodeURIComponent(path[1]) : null;
    const json =
      callId && result.json
        ? { ...(result.json as object), ...backend.callPatch.get(callId), ...(backend.closed.has(callId) && { status: "closed" }) }
        : result.json;
    return json === undefined
      ? route.fulfill({ status: result.status, headers: cors, body: "" })
      : route.fulfill({ status: result.status, headers: cors, json });
  });

  return backend;
}
