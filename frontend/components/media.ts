const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export function isUploaded(url: string): boolean {
  return url.startsWith("/uploads/");
}

export function mediaSrc(url: string): string {
  return isUploaded(url) ? `${API_URL}${url}` : url;
}