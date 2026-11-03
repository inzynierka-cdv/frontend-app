import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Niepoprawny email"),
  password: z.string().min(8, "Min. 8 znaków"),
});

export type LoginInput = z.infer<typeof loginSchema>;