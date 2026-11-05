const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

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

async function request<T>(
  method: string,
  path: string,
  options?: {
    body?: Json;
    query?: Record<string, string | number | boolean | undefined | null>;
    signal?: AbortSignal;
  },
): Promise<T> {
  const url = new URL(path.startsWith("http") ? path : `${API_BASE}${path}`);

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
      ...(options?.body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
      // tu ewentualnie Authorization z cookie / tokena
    },
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    credentials: "include",
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(res.status, data);
  }

  return data as T;
}

export const http = {
  get: <T>(path: string, query?: Parameters<typeof request>[2]["query"], signal?: AbortSignal) =>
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