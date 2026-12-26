import {
  COMPANY_HOME_PATH,
  COMPANY_LOGIN_PATH,
  PLATFORM_LOGIN_PATH,
} from "./constants";

/** Area prefixes that belong to the company (tenant) session. */
const COMPANY_PREFIXES = ["/painel", "/orcamentos", "/precos-materiais", "/usuarios", "/configuracoes", "/lancamentos", "/minha-conta"];

export function isCompanyPath(pathname: string): boolean {
  return COMPANY_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * Accepts only same-site paths ("/algo", "/algo?x=1"). Anything else
 * (absolute URLs, "//host", "/\host", "javascript:", control chars) falls back,
 * so the post-login redirect can never become an open redirect.
 */
export function safeInternalPath(candidate: unknown, fallback: string = COMPANY_HOME_PATH): string {
  if (typeof candidate !== "string" || candidate.length === 0 || candidate.length > 2048) return fallback;
  if (!candidate.startsWith("/") || candidate.startsWith("//")) return fallback;
  if (/[\\\u0000-\u001f\u007f]/.test(candidate)) return fallback;
  try {
    const base = "http://internal.invalid";
    if (new URL(candidate, base).origin !== base) return fallback;
  } catch {
    return fallback;
  }
  // Never bounce back to a login screen after logging in.
  const path = candidate.split(/[?#]/)[0];
  if (path === COMPANY_LOGIN_PATH || path === PLATFORM_LOGIN_PATH) return fallback;
  return candidate;
}

/** Post-login target for the company login: only company pages, otherwise the company home. */
export function safeCompanyNext(candidate: unknown): string {
  const path = safeInternalPath(candidate);
  return isCompanyPath(path.split(/[?#]/)[0] ?? "") ? path : COMPANY_HOME_PATH;
}

/** Where to send someone whose session is missing/expired, given where they were. */
export function loginUrlFor(pathname: string, search = ""): string {
  if (!isCompanyPath(pathname)) return PLATFORM_LOGIN_PATH;
  const here = `${pathname}${search}`;
  return `${COMPANY_LOGIN_PATH}?next=${encodeURIComponent(here)}`;
}
