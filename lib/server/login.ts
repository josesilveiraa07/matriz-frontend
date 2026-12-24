import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { errorResponse, isSameOrigin, upstream } from "./proxy";
import { writeSessionCookie, type SessionKind } from "./session";

interface TokenPayload {
  data?: { token: string; expires_at: string };
}

/** Logs in against Laravel and stores the token in an httpOnly cookie for the given session kind. */
export async function loginAndSetCookie(
  request: NextRequest,
  upstreamPath: string,
  kind: SessionKind,
): Promise<NextResponse> {
  if (!isSameOrigin(request)) return errorResponse(403, "FORBIDDEN", "Origem não permitida.");

  let res: Response;
  try {
    res = await upstream(upstreamPath, { method: "POST", body: await request.text() });
  } catch {
    return errorResponse(502, "UPSTREAM_UNAVAILABLE", "API indisponível.");
  }

  const text = await res.text();
  if (!res.ok) {
    return new NextResponse(text, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  let payload: TokenPayload;
  try {
    payload = JSON.parse(text) as TokenPayload;
  } catch {
    return errorResponse(502, "BAD_UPSTREAM", "Resposta inválida da API.");
  }
  if (!payload.data?.token) return errorResponse(502, "BAD_UPSTREAM", "Resposta inválida da API.");

  // The token never reaches the browser: only its expiry does.
  const response = NextResponse.json({ data: { expires_at: payload.data.expires_at } });
  writeSessionCookie(response, payload.data.token, payload.data.expires_at, kind);
  return response;
}
