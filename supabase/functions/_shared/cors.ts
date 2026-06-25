// Wildcard CORS — only for functions genuinely meant to be called
// cross-origin (currently just create-gift-contribution-session, which
// guests reach without going through our own frontend's API proxy).
export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Scoped CORS for functions only ever called server-to-server by our own
// Next.js API proxy routes (apps/web/app/api/*/route.ts) — the browser
// never calls these directly today, so this isn't fixing a live hole, but
// there's no reason to leave them wildcarded if that ever changes.
export const internalCorsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("WEB_APP_URL") ?? "http://localhost:3000",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
