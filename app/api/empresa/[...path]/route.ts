import type { NextRequest } from "next/server";
import { errorResponse, forward } from "@/lib/server/proxy";

// Allowlist of company endpoints the front may call (token comes from the httpOnly cookie).
// FER-39 / FER-40: add users, invitations and password entries here.
const ALLOWED: Array<{ method: string; pattern: RegExp }> = [{ method: "GET", pattern: /^me$/ }];

async function handle(request: NextRequest, ctx: RouteContext<"/api/empresa/[...path]">) {
  const { path } = await ctx.params;
  const joined = path.join("/");
  const allowed = ALLOWED.some((r) => r.method === request.method && r.pattern.test(joined));
  if (!allowed) return errorResponse(404, "NOT_FOUND", "Recurso não encontrado.");
  return forward(request, `/${joined}`, { authenticated: true, session: "company" });
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
