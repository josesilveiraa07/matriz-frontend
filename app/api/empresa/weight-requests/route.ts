import { NextResponse, type NextRequest } from "next/server";
import { apiBaseUrl } from "@/lib/server/config";
import { errorResponse, invalidOriginResponse, isSameOrigin } from "@/lib/server/proxy";
import { clearSessionCookie, readSessionToken } from "@/lib/server/session";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return invalidOriginResponse();

  const token = await readSessionToken("company");
  if (!token) return errorResponse(401, "UNAUTHENTICATED", "Sessão ausente.");

  try {
    const formData = await request.formData();
    const res = await fetch(`${apiBaseUrl()}/weight-requests`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: formData,
      cache: "no-store",
    });
    const text = await res.text();
    const response = new NextResponse(text || null, {
      status: res.status,
      headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
    });
    if (res.status === 401) clearSessionCookie(response, "company");
    return response;
  } catch {
    return errorResponse(502, "UPSTREAM_UNAVAILABLE", "API indisponível.");
  }
}
