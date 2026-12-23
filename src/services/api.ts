const BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";
const TOKEN_KEY = "mybiblevoice:v1:token";
const REFRESH_KEY = "mybiblevoice:v1:refresh";
const USER_ID_KEY = "mybiblevoice:v1:user_id";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string | null) =>
  t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  status: number;
  detail: unknown;
  constructor(status: number, detail: unknown) {
    super(typeof detail === "string" ? detail : `HTTP ${status}`);
    this.status = status;
    this.detail = detail;
  }
}

let refreshInFlight: Promise<string | null> | null = null;

async function tryRefresh(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;
  const refreshToken = localStorage.getItem(REFRESH_KEY);
  const userId = localStorage.getItem(USER_ID_KEY);
  if (!refreshToken || !userId) return null;

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${BASE}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!res.ok) {
        // Refresh failed — clear everything so the user is bounced to login
        setToken(null);
        localStorage.removeItem(REFRESH_KEY);
        localStorage.removeItem(USER_ID_KEY);
        return null;
      }
      const data = await res.json();
      setToken(data.access_token);
      if (data.refresh_token) {
        localStorage.setItem(REFRESH_KEY, data.refresh_token);
      }
      return data.access_token as string;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

async function req<T>(path: string, opts: RequestInit = {}, retry = true): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...opts, headers });

  // If 401 and we have a refresh token, refresh once and retry
  if (res.status === 401 && retry && !path.startsWith("/api/auth/")) {
    const newToken = await tryRefresh();
    if (newToken) {
      return req<T>(path, opts, false);   // retry once with the new token
    }
  }

  if (res.status === 204) return undefined as T;

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await res.json() : await res.text();
  if (!res.ok) throw new ApiError(res.status, (body as any)?.detail ?? body);
  return body as T;
}

export const http = {
  get: <T>(p: string) => req<T>(p),
  post: <T>(p: string, d?: unknown) =>
    req<T>(p, { method: "POST", body: d !== undefined ? JSON.stringify(d) : undefined }),
  put: <T>(p: string, d?: unknown) =>
    req<T>(p, { method: "PUT", body: d !== undefined ? JSON.stringify(d) : undefined }),
  del: <T>(p: string) => req<T>(p, { method: "DELETE" }),
};