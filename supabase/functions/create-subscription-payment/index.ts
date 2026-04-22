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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return json({ error: "Unauthorized" }, 401);
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );

  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();
  if (userErr || !user?.id) {
    return json(
      {
        error: "Unauthorized",
        reason: userErr?.message || "No authenticated user in JWT context",
      },
      401,
    );
  }

  let body: { plan?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const plan = body?.plan;
  const priceId =
    plan === "yearly"
      ? Deno.env.get("STRIPE_PRICE_ID_YEARLY")
      : plan === "monthly"
        ? Deno.env.get("STRIPE_PRICE_ID_MONTHLY")
        : null;

  if (!priceId || typeof priceId !== "string") {
    return json(
      {
        error:
          "Set Edge secrets STRIPE_PRICE_ID_MONTHLY and STRIPE_PRICE_ID_YEARLY for this project.",
      },
      500,
    );
  }

  const email =
    typeof user.email === "string" && user.email.includes("@")
      ? user.email.trim()
      : undefined;
  const supabaseUserId = user.id;

  let customer: Stripe.Customer;
  let subscription: Stripe.Subscription;
  try {
    customer = await stripe.customers.create({
      ...(email ? { email } : {}),
      metadata: { supabase_user_id: supabaseUserId },
    });

    subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: priceId }],
      payment_behavior: "default_incomplete",
      payment_settings: { save_default_payment_method: "on_subscription" },
      expand: ["latest_invoice.payment_intent"],
      metadata: { supabase_user_id: supabaseUserId },
    });
  } catch (stripeErr) {
    const message =
      stripeErr instanceof Error ? stripeErr.message : String(stripeErr);
    return json(
      {
        error: "Stripe API call failed",
        reason: message,
      },
      500,
    );
  }

  const invoice = subscription.latest_invoice;
  const pi =
    invoice && typeof invoice === "object" && "payment_intent" in invoice
      ? (invoice as Stripe.Invoice).payment_intent
      : null;
  const clientSecret =
    pi && typeof pi === "object" && pi !== null && "client_secret" in pi
      ? (pi as Stripe.PaymentIntent).client_secret
      : null;

  if (!clientSecret) {
    return json(
      { error: "Could not get PaymentIntent client_secret from subscription invoice." },
      500,
    );
  }

  return json({ clientSecret, subscriptionId: subscription.id });
});
