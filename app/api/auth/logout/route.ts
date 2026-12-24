import { NextResponse, type NextRequest } from "next/server";
import { errorResponse, isSameOrigin } from "@/lib/server/proxy";
import { clearSessionCookie } from "@/lib/server/session";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return errorResponse(403, "FORBIDDEN", "Origem não permitida.");
  const response = NextResponse.json({ data: { ok: true } });
  clearSessionCookie(response);
  return response;
}
