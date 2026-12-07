import type { ShortlistItem, ShortlistUpdate } from "@/lib/schemas/shortlist";

export function applyShortlistChange(
  items: ShortlistItem[],
  callId: string,
  update: ShortlistUpdate | null,
): ShortlistItem[] {
  const rest = items.filter((item) => item.callId !== callId);
  if (!update) return rest;

  const existing = items.find((item) => item.callId === callId);
  return [
    ...rest,
    {
      callId,
      status: update.status ?? existing?.status ?? "SAVED",
      starred: update.starred ?? existing?.starred ?? false,
      updatedAt: new Date().toISOString(),
    },
  ];
}