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
  const allowed = isCompanyPath(pathname) ? hasCompany : hasPlatform;
  if (!allowed) return NextResponse.redirect(new URL(loginUrlFor(pathname, search), request.url));
  return NextResponse.next();
}

export const config = {
  // Protect dashboard pages; leave api, invitation acceptance and assets public.
  matcher: [
    "/",
    "/empresas/:path*",
    "/login",
    "/entrar",
    "/painel/:path*",
    "/orcamentos/:path*",
    "/usuarios/:path*",
    "/configuracoes/:path*",
    "/lancamentos/:path*",
    "/minha-conta/:path*",
  ],
};
