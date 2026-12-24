import type { NextRequest } from "next/server";
import { errorResponse, forward } from "@/lib/server/proxy";

const ALLOWED: Array<{ method: string; pattern: RegExp }> = [
  { method: "GET", pattern: /^[A-Za-z0-9_-]{8,255}$/ },
  { method: "POST", pattern: /^[A-Za-z0-9_-]{8,255}\/accept$/ },
];

async function handle(
  request: NextRequest,
  ctx: RouteContext<"/api/invitations/[...path]">,
) {
  const { path } = await ctx.params;
  const joined = path.join("/");
  const allowed = ALLOWED.some((r) => r.method === request.method && r.pattern.test(joined));
  if (!allowed) return errorResponse(404, "NOT_FOUND", "Recurso não encontrado.");
  return forward(request, `/invitations/${joined}`, { authenticated: false });
}

export { handle as GET, handle as POST };
