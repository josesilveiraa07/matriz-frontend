import "server-only";

export { COMPANY_SESSION_COOKIE, PLATFORM_SESSION_COOKIE } from "@/lib/auth/constants";

export function apiBaseUrl(): string {
  const url = process.env.MATRIZ_API_URL;
  if (!url) throw new Error("MATRIZ_API_URL is not configured");
  return url.replace(/\/+$/, "");
}
