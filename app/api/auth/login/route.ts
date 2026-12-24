import { NextResponse, type NextRequest } from "next/server";
import { errorResponse, isSameOrigin, upstream } from "@/lib/server/proxy";
import { writeSessionCookie } from "@/lib/server/session";

interface TokenPayload {
  data?: { token: string; expires_at: string };
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return errorResponse(403, "FORBIDDEN", "Origem não permitida.");

  let res: Response;
  try {
    res = await upstream("/platform/login", { method: "POST", body: await request.text() });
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

  const payload = JSON.parse(text) as TokenPayload;
  if (!payload.data?.token) return errorResponse(502, "BAD_UPSTREAM", "Resposta inválida da API.");

  // The token never reaches the browser: only its expiry does.
  const response = NextResponse.json({ data: { expires_at: payload.data.expires_at } });
  writeSessionCookie(response, payload.data.token, payload.data.expires_at);
  return response;
}
