import { http } from "../http";
import type { LoginInput, User } from "@/lib/schemas/auth";

export const authApi = {
  register: (body: { email: string; password: string }) =>
    http.post<User>("/users/register", body),
  login: (body: LoginInput) => http.post<User>("/users/login", body),
  loginWithGoogle: (idToken: string) =>
    http.post<User>("/users/google", { id_token: idToken }),
  logout: () => http.post<void>("/users/logout"),
  me: () => http.get<User>("/users/me"),
};