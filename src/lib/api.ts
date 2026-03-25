import { getSession } from "./auth";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

type ApiOptions = RequestInit & { json?: any };

type ApiError = {
  message: string;
  status?: number;
};

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;
  const session = getSession();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (session?.token) headers.Authorization = `Bearer ${session.token}`;

  const res = await fetch(url, {
    ...options,
    headers,
    body: options.json ? JSON.stringify(options.json) : options.body,
  });

  const text = await res.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const err: ApiError = { message: data?.message || text || "Request failed", status: res.status };
    throw err;
  }
  return (data ?? (text as any)) as T;
}

export const api = {
  get: <T>(path: string) => apiRequest<T>(path),
  post: <T>(path: string, json?: any) => apiRequest<T>(path, { method: "POST", json }),
  put: <T>(path: string, json?: any) => apiRequest<T>(path, { method: "PUT", json }),
  patch: <T>(path: string, json?: any) => apiRequest<T>(path, { method: "PATCH", json }),
  del: <T>(path: string) => apiRequest<T>(path, { method: "DELETE" }),
};
