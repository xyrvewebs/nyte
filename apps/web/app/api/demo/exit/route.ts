import { NextRequest, NextResponse } from "next/server";
import { DEMO_COOKIE } from "@/lib/auth/roles";
import { publicOrigin } from "@/lib/public-origin";

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/", publicOrigin(request)));
  response.cookies.delete(DEMO_COOKIE);
  return response;
}
