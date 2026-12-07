import type { ShortlistItem, ShortlistUpdate } from "@/lib/schemas/shortlist";
import { http } from "../http";

export const shortlistApi = {
  list: () => http.get<ShortlistItem[]>("/shortlist"),

  upsert: (callId: string, update: ShortlistUpdate) =>
    http.put<ShortlistItem>(`/shortlist/${encodeURIComponent(callId)}`, update),

  remove: (callId: string) =>
    http.delete<void>(`/shortlist/${encodeURIComponent(callId)}`),
};
