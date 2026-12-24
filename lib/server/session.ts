import "server-only";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { COMPANY_SESSION_COOKIE, PLATFORM_SESSION_COOKIE } from "./config";

/** Platform and company sessions live in separate cookies and never mix. */
export type SessionKind = "platform" | "company";

export function cookieNameFor(kind: SessionKind): string {
  switch (kind) {
    case "platform":
      return PLATFORM_SESSION_COOKIE;
    case "company":
      return COMPANY_SESSION_COOKIE;
    default: {
      const unreachable: never = kind;
      return unreachable;
    }
  }
}

export async function readSessionToken(kind: SessionKind = "platform"): Promise<string | null> {
  const store = await cookies();
  return store.get(cookieNameFor(kind))?.value ?? null;
}

export function writeSessionCookie(
  response: NextResponse,
  token: string,
  expiresAt: string,
  kind: SessionKind = "platform",
) {
  const expires = new Date(expiresAt);
  const valid = !Number.isNaN(expires.getTime());
  response.cookies.set(cookieNameFor(kind), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    // Sanctum tokens may have no expiry; fall back to a session cookie.
    ...(valid ? { expires } : {}),
  });
}

export function clearSessionCookie(response: NextResponse, kind: SessionKind = "platform") {
  response.cookies.set(cookieNameFor(kind), "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}
