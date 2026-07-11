import { getStripeClient } from "../_shared/stripe.ts";
import { getSupabaseAdmin, getSupabaseForRequest } from "../_shared/supabaseAdmin.ts";
import { internalCorsHeaders } from "../_shared/cors.ts";

const stripe = getStripeClient();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: internalCorsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: internalCorsHeaders });
  }

  try {
    const { is_gift, recipient_name, recipient_contact } = await req.json();
    if (typeof is_gift !== "boolean") {
      return jsonError("is_gift is required", 400);
    }
    if (is_gift && (!recipient_name || !recipient_contact)) {
      return jsonError("recipient_name and recipient_contact are required for a gift order", 400);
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

    // Cart -> order_items snapshot. Never trust any client-supplied price —
    // pull current store_items rows fresh.
    const { data: cartRows, error: cartErr } = await admin
      .from("cart_items")
      .select("quantity, store_items(id, vendor_id, name, price, active)")
      .eq("user_id", user.id);
    if (cartErr) throw cartErr;
    if (!cartRows || cartRows.length === 0) {
      return jsonError("Your cart is empty", 400);
    }

    type CartRow = {
      quantity: number;
      store_items: { id: string; vendor_id: string; name: string; price: number; active: boolean } | null;
    };
    const rows = cartRows as unknown as CartRow[];
    if (rows.some((r) => !r.store_items || !r.store_items.active)) {
      return jsonError("One or more items in your cart are no longer available", 400);
    }

    const vendorIds = new Set(rows.map((r) => r.store_items!.vendor_id));
    if (vendorIds.size > 1) {
      return jsonError("Cart contains items from more than one store", 400, "multi_vendor_cart");
    }
    const vendorId = [...vendorIds][0];

    const { data: vendor, error: vendorErr } = await admin
      .from("vendors")
      .select("id, name, currency, kyb_status, suspended_at, tier_eligibility")
      .eq("id", vendorId)
      .single();
    if (vendorErr || !vendor) {
      return jsonError("Store not found", 404);
    }
    if (vendor.kyb_status !== "verified") {
      return jsonError("This store is not yet verified", 400);
    }
    if (vendor.suspended_at) {
      return jsonError("This store is currently unavailable", 400);
    }

    const { data: profile } = await admin
      .from("users")
      .select("current_tier")
      .eq("id", user.id)
      .single();
    if (!profile?.current_tier || !vendor.tier_eligibility.includes(profile.current_tier)) {
      return jsonError("This store isn't available at your membership tier", 403);
    }

    const totalAmount = rows.reduce((sum, r) => sum + r.store_items!.price * r.quantity, 0);

    const { data: order, error: orderErr } = await admin
      .from("orders")
      .insert({
        vendor_id: vendorId,
        buyer_id: user.id,
        is_gift,
        recipient_name: is_gift ? recipient_name : null,
        recipient_contact: is_gift ? recipient_contact : null,
        total_amount: totalAmount,
        currency: vendor.currency,
        status: "pending",
      })
      .select("id")
      .single();
    if (orderErr) throw orderErr;

    const { error: itemsErr } = await admin.from("order_items").insert(
      rows.map((r) => ({
        order_id: order.id,
        store_item_id: r.store_items!.id,
        name: r.store_items!.name,
        unit_price: r.store_items!.price,
        quantity: r.quantity,
      }))
    );
    if (itemsErr) throw itemsErr;

    const webAppUrl = Deno.env.get("WEB_APP_URL") ?? "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: rows.map((r) => ({
        price_data: {
          currency: vendor.currency.toLowerCase(),
          product_data: { name: r.store_items!.name },
          unit_amount: Math.round(r.store_items!.price * 100),
        },
        quantity: r.quantity,
      })),
      metadata: { order_id: order.id },
      // get_public_order only resolves gift orders (the buyer's own,
      // non-gift orders already have authenticated RLS access and don't
      // need a public page) — branch the destination accordingly so a
      // regular order's confirmation doesn't 404.
      success_url: is_gift
        ? `${webAppUrl}/o/${order.id}?checkout=success`
        : `${webAppUrl}/account/orders/${order.id}?checkout=success`,
      cancel_url: `${webAppUrl}/account/cart?checkout=canceled`,
    });

    await admin.from("cart_items").delete().eq("user_id", user.id);

    return new Response(JSON.stringify({ url: session.url, order_id: order.id }), {
      headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("create-order-checkout-session error:", err);
    return jsonError(err instanceof Error ? err.message : "Unknown error", 500);
  }
});

function jsonError(message: string, status: number, code?: string) {
  return new Response(JSON.stringify({ error: message, code }), {
    status,
    headers: { ...internalCorsHeaders, "Content-Type": "application/json" },
  });
}
