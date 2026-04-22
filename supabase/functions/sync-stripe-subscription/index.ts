import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Stripe from "npm:stripe@17.4.0";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
  apiVersion: "2024-11-20.acacia",
  httpClient: Stripe.createFetchHttpClient(),
});

const cors: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...cors },
  });
}

async function resolveOwnerUserId(sub: Stripe.Subscription): Promise<string | null> {
  const direct = sub.metadata?.supabase_user_id?.trim();
  if (direct?.length === 36) return direct;

  const cid =
    typeof sub.customer === "string"
      ? sub.customer
      : sub.customer && !sub.customer.deleted
        ? sub.customer.id
        : null;
  if (!cid) return null;

  const c = await stripe.customers.retrieve(cid);
  if (c.deleted) return null;
  const m = c.metadata?.supabase_user_id?.trim();
  return m?.length === 36 ? m : null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return json({ error: "Unauthorized" }, 401);
  }

  const authClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );

  const {
    data: { user },
    error: userErr,
  } = await authClient.auth.getUser();
  if (userErr || !user?.id) {
    return json(
      {
        error: "Unauthorized",
        reason: userErr?.message || "No authenticated user in JWT context",
      },
      401,
    );
  }

  let body: { subscriptionId?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const subscriptionId =
    typeof body?.subscriptionId === "string" ? body.subscriptionId.trim() : "";
  if (!subscriptionId.startsWith("sub_")) {
    return json({ error: "Invalid or missing subscriptionId" }, 400);
  }

  let sub: Stripe.Subscription;
  try {
    sub = await stripe.subscriptions.retrieve(subscriptionId);
  } catch (stripeErr) {
    const message =
      stripeErr instanceof Error ? stripeErr.message : String(stripeErr);
    return json(
      { error: "Stripe API call failed", reason: message },
      500,
    );
  }

  const ownerId = await resolveOwnerUserId(sub);
  if (!ownerId || ownerId !== user.id) {
    return json(
      {
        error: "Forbidden",
        reason: "Subscription is not linked to this account.",
      },
      403,
    );
  }

  const serviceKey =
    Deno.env.get("SERVICE_ROLE_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
    "";
  if (!serviceKey) {
    console.error("SERVICE_ROLE_KEY / SUPABASE_SERVICE_ROLE_KEY not set");
    return json({ error: "Server misconfigured" }, 500);
  }

  const admin = createClient(Deno.env.get("SUPABASE_URL") ?? "", serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const customerId =
    typeof sub.customer === "string"
      ? sub.customer
      : sub.customer && !sub.customer.deleted
        ? sub.customer.id
        : null;

  const rawPrice = sub.items.data[0]?.price;
  const priceId =
    typeof rawPrice === "string" ? rawPrice : rawPrice?.id ?? null;

  const row = {
    user_id: ownerId,
    stripe_customer_id: customerId,
    stripe_subscription_id: sub.id,
    status: sub.status,
    stripe_price_id: priceId,
    current_period_end: sub.current_period_end
      ? new Date(sub.current_period_end * 1000).toISOString()
      : null,
    cancel_at_period_end: sub.cancel_at_period_end ?? false,
  };

  const { error: upsertErr } = await admin
    .from("stripe_subscriptions")
    .upsert(row, { onConflict: "stripe_subscription_id" });

  if (upsertErr) {
    console.error("sync-stripe-subscription upsert:", upsertErr);
    return json({ error: "Database sync failed" }, 500);
  }

  return json({ ok: true, status: sub.status });
});
