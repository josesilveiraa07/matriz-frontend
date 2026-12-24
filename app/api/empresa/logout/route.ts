import { NextResponse, type NextRequest } from "next/server";
import { invalidOriginResponse, isSameOrigin, upstream } from "@/lib/server/proxy";
import { clearSessionCookie, readSessionToken } from "@/lib/server/session";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return invalidOriginResponse();

  // Revoke the token in Laravel (best effort); the local cookie is always cleared.
  const token = await readSessionToken("company");
  let revoked = false;
  if (token) {
    try {
      const res = await upstream("/logout", { method: "POST", token });
      revoked = res.ok;
      if (!res.ok) console.error(`[empresa/logout] revogação recusada pela API (status ${res.status})`);
    } catch (error) {
      console.error("[empresa/logout] falha ao revogar o token na API", error instanceof Error ? error.message : "erro desconhecido");
    }
  }

  const response = NextResponse.json({ ok: true, revoked });
  clearSessionCookie(response, "company");
  return response;
}
