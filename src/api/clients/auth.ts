import { API_BASE, http } from "../http";
import type { LoginInput, User } from "@/lib/schemas/auth";

export const authApi = {
  register: (body: { email: string; password: string }) =>
    http.post<User>("/users/register", body),
  login: (body: LoginInput) => http.post<void>("/users/login", body),
  logout: () => http.post<void>("/users/logout"),
  me: () => http.get<User>("/users/me"),
  googleLoginUrl: () => `${API_BASE}/users/oauth/google/login`,
};