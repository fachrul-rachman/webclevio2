export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://lfzlwlbz-8000.asse.devtunnels.ms";
export const API_PREFIX = "/api/v1";

export function apiUrl(path: string) {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${API_PREFIX}${p}`;
}

export async function apiFetch(input: string, init: RequestInit = {}, token?: string) {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(apiUrl(input), { ...init, headers });
}

