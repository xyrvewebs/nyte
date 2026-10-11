import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { resolveCallerVendorId } from "../_shared/vendorAuth.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const FORWARD_FROM: Record<string, string> = {
  preparing: "paid",
  ready: "preparing",
  fulfilled: "ready",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { order_id, status } = await req.json();
    if (typeof order_id !== "string") {
      return jsonError("order_id is required", 400);
    }
    if (!FORWARD_FROM[status]) {
      return jsonError("Invalid status", 400);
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
    const vendorId = await resolveCallerVendorId(admin, user.id);
    if (!vendorId) {
      return jsonError("Not authorized — no vendor profile or staff access found", 403);
    }

    const { data: order, error: orderErr } = await admin
      .from("orders")
      .select("id, vendor_id, buyer_id, total_amount, status")
      .eq("id", order_id)
      .maybeSingle();
    if (orderErr) throw orderErr;
    if (!order || order.vendor_id !== vendorId) {
      return jsonError("Order not found", 404);
    }
    if (order.status !== FORWARD_FROM[status]) {
      return jsonError(`Order must be '${FORWARD_FROM[status]}' to move to '${status}'`, 400);
    }

    let nytecoinEarned = 0;
    if (status === "fulfilled") {
      const { data: entry, error: accrueErr } = await admin
        .schema("app")
        .rpc("accrue_nytecoin", {
          p_user_id: order.buyer_id,
          p_base_amount: order.total_amount,
          p_source_ref: `order:${order.id}`,
        })
        .single<{ amount: number }>();
      // A buyer with no active paid tier has no multiplier to look up —
      // that must not block fulfillment, NYTECoin is a bonus, not a gate.
      if (accrueErr && !accrueErr.message.includes("No NYTECoin multiplier found")) {
        throw accrueErr;
      }
      nytecoinEarned = entry?.amount ?? 0;
    }

    const updates: Record<string, unknown> = { status };
    if (status === "fulfilled") {
      updates.fulfilled_at = new Date().toISOString();
      updates.nytecoin_earned = nytecoinEarned;
    }

    const { error: updateErr } = await admin.from("orders").update(updates).eq("id", order_id);
    if (updateErr) throw updateErr;

    return new Response(JSON.stringify({ status, nytecoin_earned: nytecoinEarned }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("update-order-status error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
