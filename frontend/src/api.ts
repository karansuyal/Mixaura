// Production uses same-origin paths: vercel.json proxies /api to the backend, so the session cookie is first-party.
export const BASE = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? "http://localhost:8000") : "";

export async function api<T>(path: string, body?: unknown, method = body ? "POST" : "GET"): Promise<T> {
  const res = await fetch(BASE + path, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event("unauthorized"));
    const { detail } = await res.json().catch(() => ({ detail: null }));
    throw new ApiError(res.status, typeof detail === "string" ? detail : detail?.[0]?.msg ?? "Request failed");
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
