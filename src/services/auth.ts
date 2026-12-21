import { authApi } from "./endpoints";
import { getToken, setToken } from "./api";
import type { User } from "../types";

export interface Session {
  token: string;
  user: User;
}

export const auth = {
  async login(email: string, password: string): Promise<Session> {
    const res = await authApi.login(email, password);
    setToken(res.token);
    return res;
  },
  async signup(firstName: string, email: string, password: string): Promise<Session> {
    const res = await authApi.signup(email, password, firstName);
    setToken(res.token);
    return res;
  },
  async logout(): Promise<void> {
    setToken(null);
  },
  async hydrate(): Promise<Session | null> {
    const token = getToken();
    if (!token) return null;
    try {
      const user = await authApi.me();
      return { token, user };
    } catch {
      setToken(null);
      return null;
    }
  },
  getSession(): Session | null {
    const token = getToken();
    if (!token) return null;
    return { token, user: null as unknown as User };
  },
};