import { z } from "zod";

export const shortlistStatusSchema = z.enum(["SAVED", "LATER"]);

export const shortlistItemSchema = z.object({
  callId: z.string(),
  status: shortlistStatusSchema,
  starred: z.boolean(),
  updatedAt: z.string(),
});

export type ShortlistStatus = z.infer<typeof shortlistStatusSchema>;
export type ShortlistItem = z.infer<typeof shortlistItemSchema>;
export type ShortlistUpdate = Partial<Pick<ShortlistItem, "status" | "starred">>;