import { describe, expect, it } from "vitest";
import { MutationObserver } from "@tanstack/react-query";
import { queryKeys } from "@/api";
import { ApiError } from "@/api/http";
import { createQueryClient } from "./queryClient";

const user = { id: "1", email: "jan@firma.pl", role: "USER" };

function signedIn() {
  const client = createQueryClient();
  client.setQueryData(queryKeys.auth.me, user);
  return client;
}

describe("wygasła sesja", () => {
  it("401 z dowolnego zapytania czyści zalogowanego użytkownika", async () => {
    const client = signedIn();
    await client
      .fetchQuery({ queryKey: ["calls"], queryFn: () => Promise.reject(new ApiError(401, null)), retry: false })
      .catch(() => undefined);
    expect(client.getQueryData(queryKeys.auth.me)).toBeNull();
  });

  it("401 z mutacji też czyści zalogowanego użytkownika", async () => {
    const client = signedIn();
    const mutation = new MutationObserver(client, { mutationFn: () => Promise.reject(new ApiError(401, null)) });
    await mutation.mutate().catch(() => undefined);
    expect(client.getQueryData(queryKeys.auth.me)).toBeNull();
  });

  it("inne błędy nie wylogowują", async () => {
    const client = signedIn();
    await client
      .fetchQuery({ queryKey: ["calls"], queryFn: () => Promise.reject(new ApiError(500, null)), retry: false })
      .catch(() => undefined);
    const mutation = new MutationObserver(client, { mutationFn: () => Promise.reject(new ApiError(404, null)) });
    await mutation.mutate().catch(() => undefined);
    expect(client.getQueryData(queryKeys.auth.me)).toEqual(user);
  });
});
