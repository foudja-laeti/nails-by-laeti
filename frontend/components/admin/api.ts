export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export class UnauthorizedError extends Error {}

export async function adminFetch(
  path: string,
  token: string,
  options: { method?: string; body?: unknown } = {},
) {
  const isForm = options.body instanceof FormData;
  const hasJson = options.body !== undefined && !isForm;

  const res = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(hasJson ? { "Content-Type": "application/json" } : {}),
    },
    body:
      options.body === undefined
        ? undefined
        : isForm
          ? (options.body as FormData)
          : JSON.stringify(options.body),
  });
  if (res.status === 401) {
    throw new UnauthorizedError();
  }
  return res;
}