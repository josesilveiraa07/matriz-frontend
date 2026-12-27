import type { NextRequest } from "next/server";
import { errorResponse, forward } from "@/lib/server/proxy";

// Allowlist of company endpoints the front may call (token comes from the httpOnly cookie).
const UUID = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
const ALLOWED: Array<{ method: string; pattern: RegExp }> = [
  { method: "GET", pattern: /^me$/ },
  { method: "PUT", pattern: /^me\/password$/ },
  { method: "GET", pattern: /^users$/ },
  { method: "POST", pattern: /^users\/invitations$/ },
  { method: "PUT", pattern: new RegExp(`^users/${UUID}/role$`) },
  { method: "POST", pattern: new RegExp(`^users/${UUID}/deactivation$`) },
  { method: "DELETE", pattern: new RegExp(`^users/${UUID}/deactivation$`) },
  { method: "GET", pattern: /^materials$/ },
  { method: "PUT", pattern: new RegExp(`^materials/${UUID}/price$`) },
  { method: "DELETE", pattern: new RegExp(`^materials/${UUID}/price$`) },
];

async function handle(request: NextRequest, ctx: RouteContext<"/api/empresa/[...path]">) {
  const { path } = await ctx.params;
  const joined = path.join("/");
  const allowed = ALLOWED.some((r) => r.method === request.method && r.pattern.test(joined));
  if (!allowed) return errorResponse(404, "NOT_FOUND", "Recurso não encontrado.");
  return forward(request, `/${joined}`, { authenticated: true, session: "company" });
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
