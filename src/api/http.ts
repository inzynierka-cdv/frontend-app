export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: unknown,
    message?: string,
  ) {
    super(message ?? `HTTP ${status}`);
    this.name = "ApiError";
  }
}

type Json = Record<string, unknown> | unknown[] | null;
type Query = Record<string, string | number | boolean | undefined | null>;

async function request<T>(
  method: string,
  path: string,
  options?: {
    body?: Json;
    query?: Query;
    signal?: AbortSignal;
  },
): Promise<T> {
  // Bazowy origin pozwala na wzgledne API_BASE (np. "/api" na produkcji, ten sam host co frontend)
  const origin = typeof window !== "undefined" ? window.location.origin : undefined;
  const url = new URL(path.startsWith("http") ? path : `${API_BASE}${path}`, origin);

  if (options?.query) {
    for (const [key, value] of Object.entries(options.query)) {
      if (value === undefined || value === null) continue;
      url.searchParams.set(key, String(value));
    }
  }

  const res = await fetch(url, {
    method,
    signal: options?.signal,
    headers: {
      Accept: "application/json",
      ...(options?.body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    credentials: "include",
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const detail = (data as { detail?: unknown } | null)?.detail;
    const message = typeof detail === "string" ? detail : (detail as { message?: unknown } | null)?.message;
    throw new ApiError(res.status, data, typeof message === "string" ? message : undefined);
  }

  return data as T;
}

export const http = {
  get: <T>(path: string, query?: Query, signal?: AbortSignal) =>
    request<T>("GET", path, { query, signal }),

  post: <T>(path: string, body?: Json, signal?: AbortSignal) =>
    request<T>("POST", path, { body, signal }),

  put: <T>(path: string, body?: Json, signal?: AbortSignal) =>
    request<T>("PUT", path, { body, signal }),

  patch: <T>(path: string, body?: Json, signal?: AbortSignal) =>
    request<T>("PATCH", path, { body, signal }),

  delete: <T>(path: string, signal?: AbortSignal) =>
    request<T>("DELETE", path, { signal }),
};