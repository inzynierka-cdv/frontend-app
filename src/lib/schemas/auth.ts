import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Niepoprawny email"),
  password: z.string().min(8, "Min. 8 znaków").max(128, "Max. 128 znaków"),
});

export const registerSchema = loginSchema
  .extend({ confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Hasła się różnią",
    path: ["confirmPassword"],
  });

export const userSchema = z.object({
  id: z.string(),
  email: z.email(),
  role: z.enum(["USER", "ADMIN"]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type User = z.infer<typeof userSchema>;