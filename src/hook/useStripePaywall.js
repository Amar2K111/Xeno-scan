import { useCallback, useState } from "react";
import { Alert } from "react-native";
import { useStripe } from "@stripe/stripe-react-native";
import { useAuth } from "@/src/context/AuthContext";
import { supabase } from "@/src/lib/supabase";
import {
  getPaymentApiBaseUrl,
  getPaymentApiHeaders,
  getStripePublishableKey,
  STRIPE_RETURN_URL_SCHEME,
} from "@/utils/stripeConfig";

/** After Payment Sheet success, upsert `stripe_subscriptions` immediately (webhook may lag). */
async function syncStripeSubscriptionRow(supabase, baseUrl, subscriptionId) {
  if (!subscriptionId || !baseUrl) return;
  const isSupabaseFunctions = /\/functions\/v1$/i.test(baseUrl);
  try {
    if (isSupabaseFunctions) {
      const { error } = await supabase.functions.invoke("sync-stripe-subscription", {
        body: { subscriptionId },
      });
      if (error) console.warn("[Stripe/Paywall] sync-stripe-subscription:", error);
    } else {
      const headers = await getPaymentApiHeaders();
      const res = await fetch(`${baseUrl}/sync-stripe-subscription`, {
        method: "POST",
        headers,
        body: JSON.stringify({ subscriptionId }),
      });
      if (!res.ok) {
        const text = await res.text();
        console.warn("[Stripe/Paywall] sync-stripe-subscription failed", res.status, text);
      }
    }
  } catch (e) {
    console.warn("[Stripe/Paywall] sync-stripe-subscription exception", e);
  }
}

/**
 * Full flow: Stripe Subscription (incomplete) → invoice PaymentIntent → Payment Sheet.
 * POST /create-subscription-payment — Supabase Edge Function by default, or local server/index.mjs.
 */
export function useStripePaywall() {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);

  const paySubscription = useCallback(
    async (plan) => {
      console.log("[Stripe/Paywall] paySubscription called", {
        plan,
        hasUser: !!user?.id,
        hasEmail: !!user?.email,
      });
      if (!getStripePublishableKey()) {
        console.warn("[Stripe/Paywall] missing publishable key");
        Alert.alert(
          "Configuration",
          "Add EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY to your .env (Stripe publishable key pk_test_... or pk_live_...), then restart Expo."
        );
        return false;
      }

      const base = getPaymentApiBaseUrl();
      console.log("[Stripe/Paywall] resolved payment API base", { base });
      if (!base) {
        console.warn("[Stripe/Paywall] missing payment API base");
        Alert.alert(
          "Configuration",
          "No payment API base URL. Set EXPO_PUBLIC_PAYMENT_API_URL (e.g. http://YOUR_LAN_IP:8788) or ensure src/lib/supabase.ts has the correct project URL for Edge Functions."
        );
        return false;
      }

      if (plan !== "monthly" && plan !== "yearly") {
        console.warn("[Stripe/Paywall] invalid plan", { plan });
        Alert.alert("Payment", "Choose monthly or yearly.");
        return false;
      }

      if (!user?.id) {
        console.warn("[Stripe/Paywall] blocked: no authenticated user");
        Alert.alert(
          "Sign in required",
          "Create an account or sign in before subscribing so we can activate premium on your profile."
        );
        return false;
      }

      setBusy(true);
      try {
        const payload = {
          plan,
          ...(user?.email ? { email: user.email } : {}),
          ...(user?.id ? { supabaseUserId: user.id } : {}),
        };
        const isSupabaseFunctions = /\/functions\/v1$/i.test(base);
        let data = {};

        if (isSupabaseFunctions) {
          console.log("[Stripe/Paywall] invoking Supabase Edge Function", {
            functionName: "create-subscription-payment",
          });
          const { data: fnData, error: fnError } = await supabase.functions.invoke(
            "create-subscription-payment",
            { body: payload }
          );
          data = fnData || {};
          let contextStatus = null;
          let contextBody = null;
          if (fnError?.context) {
            try {
              contextStatus = fnError.context.status ?? null;
              contextBody = await fnError.context.text();
            } catch {
              contextBody = null;
            }
          }
          console.log("[Stripe/Paywall] edge invoke result", {
            hasError: !!fnError,
            errorMessage: fnError?.message ?? null,
            hasClientSecret: typeof data?.clientSecret === "string",
            contextStatus,
            contextBody,
          });
          if (fnError) {
            let details = fnError.message || "Edge function call failed.";
            if (contextBody) {
              details = `${details}\n\n${contextBody}`;
            }
            Alert.alert("Payment", details);
            return false;
          }
        } else {
          const headers = await getPaymentApiHeaders();
          const endpoint = `${base}/create-subscription-payment`;
          console.log("[Stripe/Paywall] creating subscription payment", {
            endpoint,
            hasAuthHeader: !!headers?.Authorization,
          });
          const res = await fetch(endpoint, {
            method: "POST",
            headers,
            body: JSON.stringify(payload),
          });
          const rawBody = await res.text();
          data = (() => {
            try {
              return rawBody ? JSON.parse(rawBody) : {};
            } catch {
              return { rawBody };
            }
          })();
          console.log("[Stripe/Paywall] create-subscription-payment response", {
            ok: res.ok,
            status: res.status,
            hasClientSecret: typeof data?.clientSecret === "string",
            error: data?.error ?? null,
          });
          if (!res.ok) {
            if (res.status === 404) {
              Alert.alert(
                "Payment API",
                `Stripe function not found at:\n${endpoint}\n\nDeploy Supabase Edge Function \`create-subscription-payment\` for this project, or set EXPO_PUBLIC_PAYMENT_API_URL to your running payment server.`
              );
              return false;
            }
            Alert.alert("Payment", data?.error || `Server error (${res.status})`);
            return false;
          }
        }

        const clientSecret = data?.clientSecret;
        const subscriptionId =
          typeof data?.subscriptionId === "string" ? data.subscriptionId.trim() : null;
        if (!clientSecret || typeof clientSecret !== "string") {
          console.warn("[Stripe/Paywall] invalid client secret in response");
          Alert.alert("Payment", "Invalid response from payment server.");
          return false;
        }

        console.log("[Stripe/Paywall] initPaymentSheet start");
        const { error: initError } = await initPaymentSheet({
          merchantDisplayName: "Xeno Scan",
          paymentIntentClientSecret: clientSecret,
          returnURL: `${STRIPE_RETURN_URL_SCHEME}://stripe-redirect`,
          allowsDelayedPaymentMethods: true,
        });
        console.log("[Stripe/Paywall] initPaymentSheet result", {
          hasError: !!initError,
          errorMessage: initError?.message ?? null,
        });

        if (initError) {
          Alert.alert("Payment", initError.message ?? "Could not open payment sheet.");
          return false;
        }

        console.log("[Stripe/Paywall] presentPaymentSheet start");
        const { error: presentError } = await presentPaymentSheet();
        console.log("[Stripe/Paywall] presentPaymentSheet result", {
          hasError: !!presentError,
          code: presentError?.code ?? null,
          message: presentError?.message ?? null,
        });

        if (presentError) {
          if (presentError.code !== "Canceled") {
            Alert.alert("Payment", presentError.message ?? "Payment failed.");
          }
          return false;
        }

        console.log("[Stripe/Paywall] payment flow success");
        await syncStripeSubscriptionRow(supabase, base, subscriptionId);
        return true;
      } catch (e) {
        console.error("[Stripe/Paywall] exception", e);
        const isNet =
          e instanceof TypeError ||
          (e instanceof Error &&
            /network|failed/i.test(String(e.message)));
        Alert.alert(
          "Payment",
          isNet
            ? `Could not reach the payment API:\n${base}\n\nIf using Supabase: deploy the Edge Function create-subscription-payment and set STRIPE_* secrets.\nIf using your PC: run node server/index.mjs, set EXPO_PUBLIC_PAYMENT_API_URL to http://YOUR_LAN_IP:8788, same Wi‑Fi as the phone, then rebuild the app (Android blocks http without cleartext).`
            : e instanceof Error
              ? e.message
              : "Network error."
        );
        return false;
      } finally {
        console.log("[Stripe/Paywall] paySubscription finished");
        setBusy(false);
      }
    },
    [initPaymentSheet, presentPaymentSheet, supabase, user?.email, user?.id]
  );

  return { paySubscription, busy };
}
