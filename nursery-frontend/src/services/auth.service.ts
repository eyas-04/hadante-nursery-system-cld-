import { api, getToken, setToken } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import { mockCurrentUser } from "@/mocks/auth";
import type { LoginRequest, LoginResponse, User } from "@/types";

export const authService = {
  async login(data: LoginRequest): Promise<User> {
    let res: LoginResponse;
    if (config.useMocks) {
      await delay(600);
      res = { token: "mock-token", user: { ...mockCurrentUser, phone: data.phone } };
    } else {
      res = await api.post<LoginResponse>("/auth/login", data);
    }
    setToken(res.token);
    return res.user;
  },

  async getCurrentUser(): Promise<User> {
    if (config.useMocks) {
      await delay(100);
      return mockCurrentUser;
    }
    return api.get<User>("/auth/me");
  },

  isLoggedIn(): boolean {
    return getToken() !== null;
  },

  async logout(): Promise<void> {
    if (!config.useMocks) {
      await api.post("/auth/logout").catch(() => undefined);
    }
    setToken(null);
  },
};