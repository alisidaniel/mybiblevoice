import { authApi } from "./endpoints";
import { getToken, setToken } from "./api";
import type { User } from "../types";

const REFRESH_KEY = "mybiblevoice:v1:refresh";
const USER_ID_KEY = "mybiblevoice:v1:user_id";

export interface Session {
  token: string;
  user: User;
}

export const auth = {
  async login(email: string, password: string): Promise<Session> {
    const res = await authApi.login(email, password);
    setToken(res.token);
    if (res.refresh_token) localStorage.setItem(REFRESH_KEY, res.refresh_token);
    if (res.user?.id) localStorage.setItem(USER_ID_KEY, res.user.id);
    return { token: res.token, user: res.user };
  },

  async signup(firstName: string, email: string, password: string): Promise<Session> {
    const res = await authApi.signup(email, password, firstName);
    setToken(res.token);
    if (res.refresh_token) localStorage.setItem(REFRESH_KEY, res.refresh_token);
    if (res.user?.id) localStorage.setItem(USER_ID_KEY, res.user.id);
    return { token: res.token, user: res.user };
  },

  async logout(): Promise<void> {
    const refresh = localStorage.getItem(REFRESH_KEY);
    // Best-effort server-side revoke — don't block logout if it fails
    if (refresh) {
      try {
        await fetch(
          `${import.meta.env.VITE_API_BASE ?? "http://localhost:8000"}/api/auth/logout`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refresh_token: refresh }),
          }
        );
      } catch {
        /* ignore */
      }
    }
    setToken(null);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_ID_KEY);
  },

  async hydrate(): Promise<Session | null> {
    const token = getToken();
    if (!token) return null;
    try {
      const user = await authApi.me();
      return { token, user };
    } catch {
      setToken(null);
      localStorage.removeItem(REFRESH_KEY);
      localStorage.removeItem(USER_ID_KEY);
      return null;
    }
  },

  getSession(): Session | null {
    const token = getToken();
    if (!token) return null;
    return { token, user: null as unknown as User };
  },
};