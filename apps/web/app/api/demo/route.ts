import { NextRequest, NextResponse } from "next/server";
import { DEMO_COOKIE, type DemoRole } from "@/lib/auth/roles";
import { publicOrigin } from "@/lib/public-origin";

const DESTINATIONS: Record<DemoRole, string> = {
  member: "/account",
  vendor: "/vendor",
  admin: "/admin",
};

function isDemoRole(value: string | null): value is DemoRole {
  return value === "member" || value === "vendor" || value === "admin";
}

export async function GET(request: NextRequest) {
  const origin = publicOrigin(request);
  const role = request.nextUrl.searchParams.get("role");
  if (!isDemoRole(role)) {
    return NextResponse.redirect(new URL("/sign-in", origin));
  }

  const response = NextResponse.redirect(new URL(DESTINATIONS[role], origin));
  response.cookies.set(DEMO_COOKIE, role, {
    path: "/",
    maxAge: 60 * 60 * 24,
    sameSite: "lax",
  });
  return response;
}
