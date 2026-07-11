import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { item_id, name, description, price, active } = await req.json();
    if (typeof item_id !== "string") {
      return jsonError("item_id is required", 400);
    }
    if (price !== undefined && (typeof price !== "number" || price <= 0)) {
      return jsonError("price must be a positive number", 400);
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
    const { data: vendor, error: vendorErr } = await admin
      .from("vendors")
      .select("id")
      .eq("owner_id", user.id)
      .single();
    if (vendorErr || !vendor) {
      return jsonError("No vendor profile found", 404);
    }

    const { data: item, error: itemErr } = await admin
      .from("store_items")
      .select("id, vendor_id")
      .eq("id", item_id)
      .maybeSingle();
    if (itemErr) throw itemErr;
    if (!item || item.vendor_id !== vendor.id) {
      return jsonError("Item not found", 404);
    }

    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = price;
    if (active !== undefined) updates.active = active;

    if (Object.keys(updates).length === 0) {
      return jsonError("No fields to update", 400);
    }

    const { error: updateErr } = await admin.from("store_items").update(updates).eq("id", item_id);
    if (updateErr) throw updateErr;

    return new Response(JSON.stringify({ updated: true }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("update-store-item error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
