import { NextRequest, NextResponse } from "next/server";
import { DEMO_COOKIE } from "@/lib/auth/roles";

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/", request.url));
  response.cookies.delete(DEMO_COOKIE);
  return response;
}
