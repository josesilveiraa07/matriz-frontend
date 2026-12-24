import "server-only";

export const SESSION_COOKIE = "matriz_session";

export function apiBaseUrl(): string {
  const url = process.env.MATRIZ_API_URL;
  if (!url) throw new Error("MATRIZ_API_URL is not configured");
  return url.replace(/\/+$/, "");
}
