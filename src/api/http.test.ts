import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, http } from "./http";

function respond(status: number, body: unknown) {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));
}

async function failure(): Promise<ApiError> {
  try {
    await http.get("/companies/lookup");
  } catch (error) {
    return error as ApiError;
  }
  throw new Error("zapytanie nie zwróciło błędu");
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("komunikat błędu z backendu", () => {
  it("bierze detail, gdy jest tekstem", async () => {
    respond(409, { detail: "Użytkownik o tym adresie email już istnieje" });
    const error = await failure();
    expect(error.message).toBe("Użytkownik o tym adresie email już istnieje");
    expect(error.status).toBe(409);
  });
  it("bierze detail.message, gdy detail jest obiektem", async () => {
    respond(404, { detail: { code: "company_not_found", message: "Company not found in registries" } });
    const error = await failure();
    expect(error.message).toBe("Company not found in registries");
    expect(error.body).toEqual({ detail: { code: "company_not_found", message: "Company not found in registries" } });
  });
  it("bez treści błędu zostaje kod HTTP", async () => {
    respond(500, { detail: [{ loc: ["query"], msg: "field required" }] });
    expect((await failure()).message).toBe("HTTP 500");
  });
});
