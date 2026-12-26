import type { NextRequest } from "next/server";
import { forwardMultipart } from "@/lib/server/proxy";

export async function POST(request: NextRequest) {
  return forwardMultipart(request, "/weight-requests", { authenticated: true, session: "company" });
}
