const BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";
const TOKEN_KEY = "mybiblevoice:v1:token";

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

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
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