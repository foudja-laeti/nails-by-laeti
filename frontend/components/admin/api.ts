export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export class UnauthorizedError extends Error {}

export async function adminFetch(
  path: string,
  token: string,
  options: { method?: string; body?: unknown } = {},
) {
  const res = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  if (res.status === 401) {
    throw new UnauthorizedError();
  }
  return res;
}