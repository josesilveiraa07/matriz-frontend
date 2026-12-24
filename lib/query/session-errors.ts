import { ApiError } from "@/lib/api/errors";
import { COMPANY_LOGIN_PATH, PLATFORM_LOGIN_PATH } from "@/lib/auth/constants";
import { isCompanyPath, loginUrlFor } from "@/lib/auth/redirect";
import { qk } from "./keys";

export interface BrowserLocation {
  pathname: string;
  search: string;
}

/**
 * Where to go when the API says the session is gone (401), or null to stay.
 * Login screens call the API too (wrong credentials are not an expired session).
 */
export function unauthenticatedRedirect(error: unknown, location: BrowserLocation): string | null {
  if (!(error instanceof ApiError) || error.status !== 401) return null;
  if (location.pathname === PLATFORM_LOGIN_PATH || location.pathname === COMPANY_LOGIN_PATH) return null;
  return loginUrlFor(location.pathname, location.search);
}

/**
 * A 403 inside the company area means the profile may have changed: the cached
 * current user (menu, RequireRole) must be refetched. The `me` query itself is
 * excluded to avoid a refetch loop.
 */
export function shouldRefreshMe(error: unknown, pathname: string, queryKey?: readonly unknown[]): boolean {
  if (!(error instanceof ApiError) || error.status !== 403) return false;
  if (!isCompanyPath(pathname)) return false;
  return queryKey?.[0] !== qk.me[0] || queryKey?.[1] !== qk.me[1];
}
