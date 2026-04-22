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
  if (userErr || !user?.id) return json({ error: "Unauthorized" }, 401);

  let body: { customerId?: string; returnUrl?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const customerId =
    typeof body?.customerId === "string" ? body.customerId.trim() : "";
  if (!customerId.startsWith("cus_")) {
    return json({ error: "Missing or invalid customerId (expected cus_...)." }, 400);
  }

  const { data: row } = await supabase
    .from("stripe_subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!row?.stripe_customer_id || row.stripe_customer_id !== customerId) {
    return json({ error: "Forbidden" }, 403);
  }

  let returnUrl =
    typeof body.returnUrl === "string" ? body.returnUrl.trim() : "";
  if (!/^https:\/\//i.test(returnUrl)) {
    returnUrl = (Deno.env.get("STRIPE_PORTAL_RETURN_URL") || "").trim();
  }
  if (!/^https:\/\//i.test(returnUrl)) {
    returnUrl = "https://stripe.com";
  }

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
    return json({ url: session.url });
  } catch (e) {
    console.error("portal session:", e);
    const msg = e instanceof Error ? e.message : "error";
    return json(
      {
        error: msg,
        hint:
          "Enable Customer Portal in Stripe Dashboard → Billing → Customer portal.",
      },
      500,
    );
  }
});
