import type { NextRequest } from "next/server";

/**
 * On Netlify, request.url/request.nextUrl reflect the function's internal
 * invocation URL (an opaque per-deploy permalink host, sometimes with a
 * stray :80) rather than the public domain the visitor is actually on —
 * building an absolute redirect from that sends browsers to a host that
 * doesn't resolve. The x-forwarded-* headers carry the real public origin.
 */
export function publicOrigin(request: NextRequest): string {
  const proto = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
  return `${proto}://${host}`;
}
