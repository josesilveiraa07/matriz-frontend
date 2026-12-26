import { NextResponse, type NextRequest } from "next/server";
import {
  COMPANY_HOME_PATH,
  COMPANY_LOGIN_PATH,
  COMPANY_SESSION_COOKIE,
  PLATFORM_LOGIN_PATH,
  PLATFORM_SESSION_COOKIE,
} from "@/lib/auth/constants";
import { isCompanyPath, loginUrlFor } from "@/lib/auth/redirect";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasPlatform = request.cookies.has(PLATFORM_SESSION_COOKIE);
  const hasCompany = request.cookies.has(COMPANY_SESSION_COOKIE);

  if (pathname === PLATFORM_LOGIN_PATH) {
    if (hasPlatform) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  if (pathname === COMPANY_LOGIN_PATH) {
    if (hasCompany) return NextResponse.redirect(new URL(COMPANY_HOME_PATH, request.url));
    return NextResponse.next();
  }

  // Company area: needs the company session; platform area: the platform session.
  const company = isCompanyPath(pathname);
  const allowed = company ? hasCompany : hasPlatform;
  if (!allowed) return NextResponse.redirect(new URL(loginUrlFor(pathname, search), request.url));
  const response = NextResponse.next();
  // Protected company pages must never be restored from the back/forward cache or HTTP caches after logout.
  if (company) response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  // Protect dashboard pages; leave api, invitation acceptance and assets public.
  matcher: [
    "/",
    "/empresas/:path*",
    "/materiais/:path*",
    "/login",
    "/entrar",
    "/painel/:path*",
    "/orcamentos/:path*",
    "/precos-materiais/:path*",
    "/usuarios/:path*",
    "/configuracoes/:path*",
    "/lancamentos/:path*",
    "/minha-conta/:path*",
  ],
};
