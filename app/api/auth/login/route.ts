import type { NextRequest } from "next/server";
import { loginAndSetCookie } from "@/lib/server/login";

export async function POST(request: NextRequest) {
  return loginAndSetCookie(request, "/platform/login", "platform");
}
