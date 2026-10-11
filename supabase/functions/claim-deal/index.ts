import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Raised by app.claim_deal — safe to show the member as-is.
const KNOWN_ERRORS: Record<string, number> = {
  "Deal not found": 404,
  "This deal is no longer available": 410,
  "This deal is not available on your membership": 403,
  "You have reached the limit for this deal": 409,
  "This deal is sold out": 409,
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { deal_id, request_id } = await req.json();
    if (typeof deal_id !== "string" || !UUID.test(deal_id)) {
      return jsonError("deal_id is required", 400);
    }
    if (typeof request_id !== "string" || !UUID.test(request_id)) {
      return jsonError("request_id is required", 400);
    }

    const requestClient = getSupabaseForRequest(req);
    const {
      data: { user },
      error: userErr,
    } = await requestClient.auth.getUser();
    if (userErr || !user) {
      return jsonError("Not authenticated", 401);
    }

    const admin = getSupabaseAdmin();

    const { data: withinLimit, error: rateLimitErr } = await admin.rpc("check_rate_limit", {
      p_bucket_key: `claim-deal:${user.id}`,
      p_max_events: 10,
      p_window: "1 minute",
    });
    if (rateLimitErr) throw rateLimitErr;
    if (!withinLimit) {
      return jsonError("Slow down a little and try again", 429);
    }

    const { data: claim, error: claimErr } = await admin.schema("app").rpc("claim_deal", {
      p_user_id: user.id,
      p_deal_id: deal_id,
      p_request_id: request_id,
    });
    if (claimErr) {
      const status = KNOWN_ERRORS[claimErr.message];
      if (status) return jsonError(claimErr.message, status);
      throw claimErr;
    }

    return new Response(JSON.stringify({ claim: { id: claim.id, status: claim.status } }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("claim-deal error:", err);
    return jsonError("Could not claim this deal", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
