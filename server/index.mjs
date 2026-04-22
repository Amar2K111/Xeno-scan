/**
 * Dev-only: Stripe PaymentIntents + subscription PaymentSheet client secrets.
 * Do not expose publicly without auth. Replace with Supabase Edge Function in production.
 */
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import cors from "cors";
import express from "express";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Try project root first (where most people keep STRIPE_SECRET_KEY), then server-local, then cwd.
const envPaths = [
  path.join(__dirname, "..", ".env"),
  path.join(__dirname, ".env"),
  path.join(process.cwd(), ".env"),
];
for (const p of envPaths) {
  dotenv.config({ path: p });
}

const PORT = Number(process.env.PORT) || 8788;
const secret = process.env.STRIPE_SECRET_KEY;
if (!secret || !secret.startsWith("sk_")) {
  console.error(
    "Missing STRIPE_SECRET_KEY. Add this line to your project root .env (next to package.json) or server/.env:\n" +
      "  STRIPE_SECRET_KEY=sk_test_...\n" +
      "Get test keys: https://dashboard.stripe.com/test/apikeys"
  );
  process.exit(1);
}

const stripe = new Stripe(secret);

/**
 * Same ownership rules as Supabase `stripe-webhook` / `sync-stripe-subscription` Edge Function.
 * @param {import("stripe").Stripe.Subscription} sub
 * @param {import("stripe").Stripe} stripeClient
 */
async function resolveOwnerUserIdFromStripeSubscription(sub, stripeClient) {
  const direct = sub.metadata?.supabase_user_id?.trim();
  if (direct?.length === 36) return direct;
  const cid =
    typeof sub.customer === "string"
      ? sub.customer
      : sub.customer && !sub.customer.deleted
        ? sub.customer.id
        : null;
  if (!cid) return null;
  const c = await stripeClient.customers.retrieve(cid);
  if (c.deleted) return null;
  const m = c.metadata?.supabase_user_id?.trim();
  return m?.length === 36 ? m : null;
}

if (!process.env.STRIPE_PRICE_ID_MONTHLY || !process.env.STRIPE_PRICE_ID_YEARLY) {
  console.warn(
    "[stripe] STRIPE_PRICE_ID_MONTHLY / STRIPE_PRICE_ID_YEARLY not set — /create-subscription-payment will fail until you add recurring Price IDs from the Stripe Dashboard."
  );
}

const app = express();
app.use(cors());
app.use(express.json());

/**
 * Payment Sheet for subscriptions: incomplete subscription → invoice PaymentIntent client_secret.
 * Set STRIPE_PRICE_ID_MONTHLY and STRIPE_PRICE_ID_YEARLY in env (recurring Prices from Stripe Dashboard).
 */
app.post("/create-subscription-payment", async (req, res) => {
  try {
    const plan = req.body?.plan;
    const priceId =
      plan === "yearly"
        ? process.env.STRIPE_PRICE_ID_YEARLY
        : plan === "monthly"
          ? process.env.STRIPE_PRICE_ID_MONTHLY
          : null;

    if (!priceId || typeof priceId !== "string") {
      res.status(500).json({
        error:
          "Set STRIPE_PRICE_ID_MONTHLY and STRIPE_PRICE_ID_YEARLY in .env (Stripe Dashboard → Products → recurring Prices, e.g. price_xxx).",
      });
      return;
    }

    const email =
      typeof req.body?.email === "string" && req.body.email.includes("@")
        ? req.body.email.trim()
        : undefined;
    const supabaseUserId =
      typeof req.body?.supabaseUserId === "string"
        ? req.body.supabaseUserId.trim()
        : undefined;

    const metadata = {};
    if (supabaseUserId) metadata.supabase_user_id = supabaseUserId;

    const customer = await stripe.customers.create({
      ...(email ? { email } : {}),
      ...(Object.keys(metadata).length ? { metadata } : {}),
    });

    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: priceId }],
      payment_behavior: "default_incomplete",
      payment_settings: { save_default_payment_method: "on_subscription" },
      expand: ["latest_invoice.payment_intent"],
      ...(supabaseUserId
        ? { metadata: { supabase_user_id: supabaseUserId } }
        : {}),
    });

    const invoice = subscription.latest_invoice;
    const pi = invoice && typeof invoice === "object" ? invoice.payment_intent : null;
    const clientSecret =
      pi && typeof pi === "object" && "client_secret" in pi
        ? pi.client_secret
        : null;

    if (!clientSecret) {
      res.status(500).json({
        error: "Could not get PaymentIntent client_secret from subscription invoice.",
      });
      return;
    }

    res.json({ clientSecret, subscriptionId: subscription.id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e instanceof Error ? e.message : "error" });
  }
});

/**
 * After Payment Sheet success: upsert `public.stripe_subscriptions` (mirrors Supabase Edge Function).
 * Requires SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in `.env`.
 */
app.post("/sync-stripe-subscription", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseAnon = process.env.SUPABASE_ANON_KEY;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseAnon) {
      res.status(500).json({
        error: "Set SUPABASE_URL and SUPABASE_ANON_KEY in .env for subscription sync.",
      });
      return;
    }
    if (!serviceKey) {
      res.status(500).json({
        error:
          "Set SUPABASE_SERVICE_ROLE_KEY in .env so paid subscriptions can be written to Supabase.",
      });
      return;
    }

    const authClient = createClient(supabaseUrl, supabaseAnon, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: userErr,
    } = await authClient.auth.getUser();
    if (userErr || !user?.id) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const subscriptionId =
      typeof req.body?.subscriptionId === "string"
        ? req.body.subscriptionId.trim()
        : "";
    if (!subscriptionId.startsWith("sub_")) {
      res.status(400).json({ error: "Invalid or missing subscriptionId" });
      return;
    }

    let sub;
    try {
      sub = await stripe.subscriptions.retrieve(subscriptionId);
    } catch (e) {
      res.status(500).json({
        error: e instanceof Error ? e.message : "Stripe retrieve failed",
      });
      return;
    }

    const ownerId = await resolveOwnerUserIdFromStripeSubscription(sub, stripe);
    if (!ownerId || ownerId !== user.id) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    const admin = createClient(supabaseUrl, serviceKey, {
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
      res.status(500).json({ error: "Database sync failed" });
      return;
    }

    res.json({ ok: true, status: sub.status });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e instanceof Error ? e.message : "error" });
  }
});

/**
 * Stripe Customer Portal — cancel, switch plan, payment method (configure portal in Dashboard).
 * Body: { customerId: "cus_...", returnUrl?: "https://..." | "myapp://..." }
 */
app.post("/create-customer-portal-session", async (req, res) => {
  try {
    const customerId =
      typeof req.body?.customerId === "string" ? req.body.customerId.trim() : "";
    if (!customerId.startsWith("cus_")) {
      res.status(400).json({ error: "Missing or invalid customerId (expected cus_...)." });
      return;
    }

    // Stripe requires HTTPS for return_url (custom app schemes are rejected).
    let returnUrl =
      typeof req.body?.returnUrl === "string" ? req.body.returnUrl.trim() : "";
    if (!/^https:\/\//i.test(returnUrl)) {
      returnUrl = (process.env.STRIPE_PORTAL_RETURN_URL || "").trim();
    }
    if (!/^https:\/\//i.test(returnUrl)) {
      returnUrl = "https://stripe.com";
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });

    res.json({ url: session.url });
  } catch (e) {
    console.error("create-customer-portal-session:", e);
    const msg = e instanceof Error ? e.message : "error";
    res.status(500).json({
      error: msg,
      hint:
        "Enable Customer Portal: Stripe Dashboard → Settings → Billing → Customer portal. Add your return URL to allowed redirect URLs if required.",
    });
  }
});

app.post("/create-payment-intent", async (req, res) => {
  try {
    let amount = Number(req.body?.amount);
    let currency = String(req.body?.currency ?? "usd").toLowerCase();
    if (!Number.isFinite(amount) || amount < 1) amount = 1099;
    if (!/^[a-z]{3}$/.test(currency)) currency = "usd";

    const pi = await stripe.paymentIntents.create({
      amount: Math.round(amount),
      currency,
      automatic_payment_methods: { enabled: true },
    });

    // Same shape as Stripe tutorials (`clientSecret`) and our app (`paymentIntent`)
    res.json({
      clientSecret: pi.client_secret,
      paymentIntent: pi.client_secret,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e instanceof Error ? e.message : "error" });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Payment dev server: http://localhost:${PORT}/create-payment-intent`);
  console.log(`Subscriptions:      http://localhost:${PORT}/create-subscription-payment`);
  console.log(`Sync after pay:     http://localhost:${PORT}/sync-stripe-subscription`);
  console.log(`Customer portal:    http://localhost:${PORT}/create-customer-portal-session`);
  console.log(`Android emulator:   http://10.0.2.2:${PORT}/`);
});
