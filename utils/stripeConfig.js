import * as Linking from "expo-linking";
import { supabase, supabaseAnonKey, supabaseUrl } from "@/src/lib/supabase";

/** Required for Supabase Edge Functions (`verify_jwt`). Local Node server ignores extra headers. */
export async function getPaymentApiHeaders() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return {
    "Content-Type": "application/json",
    ...(supabaseAnonKey ? { apikey: supabaseAnonKey } : {}),
    ...(session?.access_token
      ? { Authorization: `Bearer ${session.access_token}` }
      : {}),
  };
}

/** Must match expo.scheme in app.json (used for 3DS / redirect return to app). */
export const STRIPE_RETURN_URL_SCHEME = "xenoscan";

/**
 * Stripe Billing Portal requires `return_url` to be HTTPS — not exp:// or xenoscan://.
 * Set EXPO_PUBLIC_STRIPE_PORTAL_RETURN_URL=https://yourdomain.com/... in .env (public OK).
 * If unset, the server falls back to its own STRIPE_PORTAL_RETURN_URL or https://stripe.com.
 */
export function getStripePortalReturnUrl() {
  const envUrl = process.env.EXPO_PUBLIC_STRIPE_PORTAL_RETURN_URL?.trim();
  if (envUrl && /^https:\/\//i.test(envUrl)) return envUrl;
  try {
    const u = Linking.createURL("/settings");
    if (typeof u === "string" && /^https:\/\//i.test(u)) return u;
  } catch {
    /* noop */
  }
  return "";
}

/**
 * Publishable key only — safe in the app. Set in `.env`:
 * EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
 */
export function getStripePublishableKey() {
  return process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";
}

/**
 * Base URL for Stripe payment routes:
 * 1. `EXPO_PUBLIC_PAYMENT_API_URL` only if set (local Node, etc.). Remove this line from `.env` to use Supabase only.
 * 2. Otherwise: Supabase Edge Functions at `<supabaseUrl>/functions/v1` (see `src/lib/supabase.ts`).
 * There is no implicit localhost fallback — that caused dev builds to ignore Supabase.
 */
export function getPaymentApiBaseUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_PAYMENT_API_URL;
  if (fromEnv && typeof fromEnv === "string" && fromEnv.trim()) {
    return fromEnv.replace(/\/$/, "");
  }
  if (supabaseUrl && typeof supabaseUrl === "string") {
    return `${supabaseUrl.replace(/\/$/, "")}/functions/v1`;
  }
  return "";
}
