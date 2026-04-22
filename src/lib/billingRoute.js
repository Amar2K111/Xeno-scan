import { Platform } from "react-native";
import Purchases from "react-native-purchases";

/**
 * Checkout routing for **yearly** only (monthly is always native IAP in useSubscription).
 *
 * - **US storefront/account only:** yearly → Stripe
 * - **All other storefronts:** yearly → native IAP
 * - **Monthly:** always native IAP (handled in the hook, not here)
 */

let stripeBillingResolved = null;
/** Avoid duplicate prefetch when React Strict Mode runs effects twice in dev. */
let billingPrefetchOnceDone = false;

/**
 * Clears the cached Stripe vs native decision (e.g. after logout if you need a fresh storefront read).
 */
export function clearStripeBillingRouteCache() {
  stripeBillingResolved = null;
}

/**
 * Warms `getShouldUseStripeBillingAsync` once per JS session (e.g. on paywall mount).
 * Idempotent: safe to call from Strict Mode double-mounted effects.
 */
export function prefetchBillingRouteOnce() {
  if (billingPrefetchOnceDone) return;
  billingPrefetchOnceDone = true;
  void getShouldUseStripeBillingAsync();
}

/**
 * True = use Stripe for **yearly** only. False = native IAP (yearly).
 * Policy: Stripe only for US storefront/account signals.
 */
export async function getShouldUseStripeBillingAsync() {
  if (stripeBillingResolved !== null) {
    return stripeBillingResolved;
  }

  if (Platform.OS !== "ios" && Platform.OS !== "android") {
    stripeBillingResolved = false;
    return stripeBillingResolved;
  }

  // 1) Prefer store/account storefront from RevenueCat SDK.
  try {
    if (typeof Purchases.getStorefront === "function") {
      const storefront = await Purchases.getStorefront();
      const storefrontCode = String(
        storefront?.countryCode ?? storefront?.identifier ?? storefront ?? ""
      )
        .trim()
        .toUpperCase();
      if (storefrontCode) {
        stripeBillingResolved = storefrontCode === "US" || storefrontCode === "USA";
        return stripeBillingResolved;
      }
    }
  } catch {
    // Ignore and continue with store-product fallback.
  }

  // 2) Fallback to store product currency from RevenueCat offerings.
  try {
    const fetchedOfferings = await Purchases.getOfferings();
    const packages = fetchedOfferings?.current?.availablePackages || [];
    const yearlyPkg =
      packages.find((pkg) => pkg?.packageType === "ANNUAL") ||
      packages.find((pkg) => pkg?.identifier?.toLowerCase?.().includes("annual"));
    const currencyCode = String(
      yearlyPkg?.product?.currencyCode ??
        yearlyPkg?.storeProduct?.currencyCode ??
        ""
    )
      .trim()
      .toUpperCase();
    if (currencyCode) {
      stripeBillingResolved = currencyCode === "USD";
      return stripeBillingResolved;
    }
  } catch {
    // Ignore and use safe default below.
  }

  // Safe compliance default: native IAP if we cannot prove US storefront.
  stripeBillingResolved = false;
  return stripeBillingResolved;
}
