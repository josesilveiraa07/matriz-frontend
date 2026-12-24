import { NextRequest } from "next/server";

export const HOST = "app.test";

export function makeRequest(
  path: string,
  init: { method?: string; origin?: string | null; body?: string; headers?: Record<string, string> } = {},
): NextRequest {
  const headers: Record<string, string> = { host: HOST, ...init.headers };
  const origin = init.origin === undefined ? `http://${HOST}` : init.origin;
  if (origin) headers.origin = origin;
  return new NextRequest(`http://${HOST}${path}`, {
    method: init.method ?? "GET",
    headers,
    body: init.body,
  });
}

export function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
