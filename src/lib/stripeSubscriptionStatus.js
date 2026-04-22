/** Status values that should unlock premium (align with Stripe subscription.status). */
export const STRIPE_ACTIVE_STATUSES = ["active", "trialing"];
let stripeTableMissingLogged = false;

function isMissingStripeTableError(error) {
  const message = error?.message || "";
  return (
    message.includes("Could not find the table 'public.stripe_subscriptions'") ||
    message.includes("relation \"public.stripe_subscriptions\" does not exist") ||
    error?.code === "PGRST205"
  );
}

/**
 * @param {import('@supabase/supabase-js').SupabaseClient} supabase
 * @param {string} userId
 */
export async function fetchStripeSubscriptionRow(supabase, userId) {
  if (!userId) return null;
  const { data, error } = await supabase
    .from("stripe_subscriptions")
    .select(
      "status, stripe_subscription_id, stripe_customer_id, current_period_end, cancel_at_period_end"
    )
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(50);

  if (error) {
    if (isMissingStripeTableError(error)) {
      if (!stripeTableMissingLogged) {
        stripeTableMissingLogged = true;
        console.log(
          "stripe_subscriptions table missing; using RevenueCat as billing source of truth."
        );
      }
      return null;
    }
    console.warn("stripe_subscriptions:", error.message);
    return null;
  }
  if (!Array.isArray(data) || data.length === 0) {
    return null;
  }

  // A user can have multiple historical subscriptions. Prefer the currently active/trialing row.
  const activeRow = data.find((row) =>
    STRIPE_ACTIVE_STATUSES.includes(row?.status)
  );

  return activeRow ?? data[0];
}

export function isStripeSubscriptionAccessActive(row) {
  return !!row && STRIPE_ACTIVE_STATUSES.includes(row.status);
}

/**
 * After checkout, the webhook may take a few seconds — poll until row is active or attempts exhausted.
 * @returns {Promise<boolean>} true if an active/trialing row was found
 */
export async function pollStripeSubscriptionActive(
  supabase,
  userId,
  { attempts = 18, delayMs = 700 } = {}
) {
  if (!userId) return false;
  for (let i = 0; i < attempts; i++) {
    const row = await fetchStripeSubscriptionRow(supabase, userId);
    if (isStripeSubscriptionAccessActive(row)) return true;
    if (i < attempts - 1) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return false;
}
