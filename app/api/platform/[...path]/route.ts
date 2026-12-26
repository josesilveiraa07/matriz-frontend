import type { NextRequest } from "next/server";
import { errorResponse, forward } from "@/lib/server/proxy";

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

// Allowlist: only the platform endpoints the dashboard needs.
// Materials have no DELETE on purpose: they are deactivated, never removed.
const ALLOWED: Array<{ method: string; pattern: RegExp }> = [
  { method: "GET", pattern: /^companies$/ },
  { method: "POST", pattern: /^companies$/ },
  { method: "POST", pattern: /^companies\/[0-9a-f-]{36}\/invitations$/i },
  { method: "DELETE", pattern: /^invitations\/[0-9a-f-]{36}$/i },
  { method: "GET", pattern: /^materials$/ },
  { method: "POST", pattern: /^materials$/ },
  { method: "PUT", pattern: new RegExp(`^materials/${UUID}$`, "i") },
  { method: "POST", pattern: new RegExp(`^materials/${UUID}/deactivation$`, "i") },
  { method: "POST", pattern: new RegExp(`^materials/${UUID}/reactivation$`, "i") },
];

async function handle(
  request: NextRequest,
  ctx: RouteContext<"/api/platform/[...path]">,
) {
  const { path } = await ctx.params;
  const joined = path.join("/");
  const allowed = ALLOWED.some((r) => r.method === request.method && r.pattern.test(joined));
  if (!allowed) return errorResponse(404, "NOT_FOUND", "Recurso não encontrado.");
  return forward(request, `/platform/${joined}`, { authenticated: true });
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
