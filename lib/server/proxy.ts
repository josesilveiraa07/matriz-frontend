import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { apiBaseUrl } from "./config";
import { clearSessionCookie, readSessionToken, type SessionKind } from "./session";

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/** CSRF defence in depth (on top of SameSite=Strict): same-origin only for mutations. */
export function isSameOrigin(request: NextRequest): boolean {
  if (!MUTATING.has(request.method)) return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export const INVALID_ORIGIN_MESSAGE = "Origem da requisição não permitida.";

export function invalidOriginResponse() {
  return errorResponse(403, "INVALID_ORIGIN", INVALID_ORIGIN_MESSAGE);
}

export function errorResponse(status: number, code: string, message: string) {
  return NextResponse.json(
    { error: { code, message, details: {}, request_id: null } },
    { status },
  );
}

export async function upstream(
  path: string,
  init: { method: string; body?: string | null; token?: string | null; requestId?: string | null },
): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (init.body) headers["Content-Type"] = "application/json";
  if (init.token) headers.Authorization = `Bearer ${init.token}`;
  if (init.requestId) headers["X-Request-Id"] = init.requestId;

  return fetch(`${apiBaseUrl()}${path}`, {
    method: init.method,
    headers,
    body: init.body ?? undefined,
    cache: "no-store",
  });
}

function relay(res: Response, text: string) {
  return new NextResponse(text || null, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
  });
}

/** Forwards a request to Laravel, attaching the Bearer token from the httpOnly cookie. */
export async function forward(
  request: NextRequest,
  upstreamPath: string,
  options: { authenticated: boolean; session?: SessionKind },
): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return invalidOriginResponse();
  }

  const session = options.session ?? "platform";
  let token: string | null = null;
  if (options.authenticated) {
    token = await readSessionToken(session);
    if (!token) return errorResponse(401, "UNAUTHENTICATED", "Sessão ausente.");
  }

  const body = MUTATING.has(request.method) ? await request.text() : null;
  try {
    const res = await upstream(upstreamPath + request.nextUrl.search, {
      method: request.method,
      body: body || null,
      token,
    });
    const response = relay(res, await res.text());
    if (res.status === 401 && options.authenticated) clearSessionCookie(response, session);
    return response;
  } catch {
    return errorResponse(502, "UPSTREAM_UNAVAILABLE", "API indisponível.");
  }
}

/** Forwards a multipart upload. The JSON catch-all cannot carry a file. */
export async function forwardMultipart(
  request: NextRequest,
  upstreamPath: string,
  options: { authenticated: boolean; session?: SessionKind },
): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return invalidOriginResponse();
  }

  const session = options.session ?? "platform";
  let token: string | null = null;
  if (options.authenticated) {
    token = await readSessionToken(session);
    if (!token) return errorResponse(401, "UNAUTHENTICATED", "Sessão ausente.");
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse(400, "INVALID_BODY", "Não foi possível ler o arquivo enviado.");
  }

  try {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${apiBaseUrl()}${upstreamPath}${request.nextUrl.search}`, {
      method: request.method,
      headers,
      body: formData,
      cache: "no-store",
    });
    const response = relay(res, await res.text());
    if (res.status === 401 && options.authenticated) clearSessionCookie(response, session);
    return response;
  } catch {
    return errorResponse(502, "UPSTREAM_UNAVAILABLE", "API indisponível.");
  }
}
