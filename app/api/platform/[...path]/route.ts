import type { NextRequest } from "next/server";
import { errorResponse, forward } from "@/lib/server/proxy";

// Allowlist: only the platform endpoints the dashboard needs.
const ALLOWED: Array<{ method: string; pattern: RegExp }> = [
  { method: "GET", pattern: /^companies$/ },
  { method: "POST", pattern: /^companies$/ },
  { method: "POST", pattern: /^companies\/[0-9a-f-]{36}\/invitations$/i },
  { method: "DELETE", pattern: /^invitations\/[0-9a-f-]{36}$/i },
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

export { handle as GET, handle as POST, handle as DELETE };
