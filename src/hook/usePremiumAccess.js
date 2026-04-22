import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import {
  fetchStripeSubscriptionRow,
  isStripeSubscriptionAccessActive,
} from "../lib/stripeSubscriptionStatus";
import { useRevenueCat } from "../provider/RevenueCatProvider";

/**
 * Premium = App Store / Play (RevenueCat) OR active Stripe subscription row in Supabase.
 */
export function usePremiumAccess() {
  const { user, loading: authLoading } = useAuth();
  const { isSubscribed, loading: rcLoading } = useRevenueCat();
  const [stripeActive, setStripeActive] = useState(false);
  const [stripeCustomerId, setStripeCustomerId] = useState(null);
  const [stripeReady, setStripeReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (!user?.id) {
      setStripeActive(false);
      setStripeCustomerId(null);
      setStripeReady(true);
      return undefined;
    }

    setStripeReady(false);
    (async () => {
      try {
        const row = await fetchStripeSubscriptionRow(supabase, user.id);
        if (!cancelled) {
          setStripeActive(isStripeSubscriptionAccessActive(row));
          setStripeCustomerId(
            row?.stripe_customer_id && typeof row.stripe_customer_id === "string"
              ? row.stripe_customer_id
              : null
          );
        }
      } catch {
        if (!cancelled) {
          setStripeActive(false);
          setStripeCustomerId(null);
        }
      } finally {
        if (!cancelled) setStripeReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const loading =
    authLoading || rcLoading || (!!user?.id && !stripeReady);

  const hasPremium = isSubscribed || stripeActive;

  return {
    loading,
    hasPremium,
    isSubscribed,
    stripeActive,
    stripeCustomerId,
  };
}
