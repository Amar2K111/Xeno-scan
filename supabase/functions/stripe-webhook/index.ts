import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Stripe from "npm:stripe@17.4.0";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
  apiVersion: "2024-11-20.acacia",
  httpClient: Stripe.createFetchHttpClient(),
});

// Deno Edge must verify with Web Crypto (see Supabase Stripe webhook example).
const stripeWebhookCrypto = Stripe.createSubtleCryptoProvider();

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function resolveUserId(sub: Stripe.Subscription): Promise<string | null> {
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

async function syncSubscription(sub: Stripe.Subscription) {
  const userId = await resolveUserId(sub);
  if (!userId) {
    console.warn("stripe-webhook: no supabase_user_id on subscription or customer", sub.id);
    return;
  }

  const customerId =
    typeof sub.customer === "string"
      ? sub.customer
      : sub.customer && !sub.customer.deleted
        ? sub.customer.id
        : null;

  const rawPrice = sub.items.data[0]?.price;
  const priceId =
    typeof rawPrice === "string" ? rawPrice : rawPrice?.id ?? null;

  // Custom secret SERVICE_ROLE_KEY — Dashboard forbids manual secrets named SUPABASE_* (reserved).
  const serviceKey =
    Deno.env.get("SERVICE_ROLE_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
    "";

  const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const row = {
    user_id: userId,
    stripe_customer_id: customerId,
    stripe_subscription_id: sub.id,
    status: sub.status,
    stripe_price_id: priceId,
    current_period_end: sub.current_period_end
      ? new Date(sub.current_period_end * 1000).toISOString()
      : null,
    cancel_at_period_end: sub.cancel_at_period_end ?? false,
  };

  const { error } = await supabase
    .from("stripe_subscriptions")
    .upsert(row, { onConflict: "stripe_subscription_id" });

  if (error) {
    console.error("stripe-webhook upsert:", error);
    throw error;
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  // Must match "Signing secret" for THIS webhook endpoint (test vs live each have their own whsec_).
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET")?.trim();
  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set");
    return jsonResponse({ error: "Server misconfigured" }, 500);
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return jsonResponse({ error: "No signature" }, 400);
  }

  // Raw body only — do not use req.json() first (breaks signature).
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      webhookSecret,
      undefined,
      stripeWebhookCrypto,
    );
  } catch (e) {
    console.error("stripe-webhook signature:", e);
    return jsonResponse({ error: "Invalid signature" }, 400);
  }

  try {
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        await syncSubscription(sub);
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await syncSubscription(sub);
        break;
      }
      default:
        break;
    }
  } catch (e) {
    console.error("stripe-webhook handler:", e);
    return jsonResponse({ error: "Handler failed" }, 500);
  }

  return jsonResponse({ received: true });
});
