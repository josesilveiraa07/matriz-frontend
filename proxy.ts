import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "matriz_session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (pathname === "/login") {
    if (hasSession) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  if (!hasSession) {
    const url = new URL("/login", request.url);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // Protect dashboard pages; leave api, invitation acceptance and assets public.
  matcher: ["/", "/empresas/:path*", "/login"],
};
