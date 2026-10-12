import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { resolveCallerVendorId } from "../_shared/vendorAuth.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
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

    // Reads via the admin client because this needs to reach into gifts
    // for recipient_id — vendor staff have no RLS visibility into
    // arbitrary gift rows, same reasoning the redemption-preview
    // functions already rely on. Only aggregate counts/sums go back to
    // the client, never raw gift/recipient rows.
    const { data: redemptions, error: redemptionsErr } = await admin
      .from("redemptions")
      .select("created_at, drawdown_amount, gift_id, gifts(recipient_id)")
      .eq("vendor_id", vendorId)
      .eq("status", "approved");
    if (redemptionsErr) throw redemptionsErr;

    const rows = redemptions ?? [];
    const total_redemptions = rows.length;
    const total_drawdown = rows.reduce((sum, r) => sum + r.drawdown_amount, 0);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 30);
    const buckets = new Map<string, { count: number; amount: number }>();
    for (const r of rows) {
      const createdAt = new Date(r.created_at);
      if (createdAt < thirtyDaysAgo) continue;
      const day = createdAt.toISOString().slice(0, 10);
      const bucket = buckets.get(day) ?? { count: 0, amount: 0 };
      bucket.count += 1;
      bucket.amount += r.drawdown_amount;
      buckets.set(day, bucket);
    }
    const last_30_days = Array.from(buckets.entries())
      .map(([date, b]) => ({ date, count: b.count, amount: b.amount }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const visitsByRecipient = new Map<string, number>();
    for (const r of rows) {
      const recipientId = (r.gifts as unknown as { recipient_id: string | null } | null)?.recipient_id;
      if (!recipientId) continue;
      visitsByRecipient.set(recipientId, (visitsByRecipient.get(recipientId) ?? 0) + 1);
    }
    const unique_visitors = visitsByRecipient.size;
    const repeat_visitors = Array.from(visitsByRecipient.values()).filter((count) => count > 1)
      .length;

    return new Response(
      JSON.stringify({
        total_redemptions,
        total_drawdown,
        last_30_days,
        unique_visitors,
        repeat_visitors,
      }),
      { headers: { ...internalCorsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("vendor-analytics error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
