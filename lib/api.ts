import { getToken, redirectToLogin } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

const PUBLIC_PATHS = ["/admin/login"];

function isProtectedPath(path: string) {
  return !PUBLIC_PATHS.some((publicPath) => path.startsWith(publicPath));
}

export type ApiError = { message: string };

export async function api<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const authToken = token === undefined ? getToken() : token;

  if (isProtectedPath(path) && !authToken) {
    redirectToLogin();
    throw new Error("Session expired. Please sign in again.");
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && isProtectedPath(path)) {
      redirectToLogin();
    }
    throw new Error(data.message || "Request failed");
  }

  return data as T;
}

export { API_URL };
