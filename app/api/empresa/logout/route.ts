import { NextResponse, type NextRequest } from "next/server";
import { errorResponse, isSameOrigin, upstream } from "@/lib/server/proxy";
import { clearSessionCookie, readSessionToken } from "@/lib/server/session";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return errorResponse(403, "FORBIDDEN", "Origem não permitida.");

  // Revoke the token in Laravel (best effort); the local cookie is always cleared.
  const token = await readSessionToken("company");
  if (token) {
    try {
      await upstream("/logout", { method: "POST", token });
    } catch {
      // API unavailable: still end the local session.
    }
  }

  const response = NextResponse.json({ data: { ok: true } });
  clearSessionCookie(response, "company");
  return response;
}
