import { http } from "@/services/http";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type AuthSession = {
  token: string;
  user: AuthUser;
};

export async function register(name: string, email: string, password: string): Promise<AuthSession> {
  return http.post<AuthSession>("/auth/register", { name, email, password });
}

export async function login(email: string, password: string): Promise<AuthSession> {
  return http.post<AuthSession>("/auth/login", { email, password });
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  return http.post<void>("/auth/change-password", { currentPassword, newPassword });
}
