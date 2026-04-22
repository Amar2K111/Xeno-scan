import { useCallback, useState } from "react";
import { Alert, Platform } from "react-native";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { useRouter } from "expo-router";
import {
  getPaymentApiBaseUrl,
  getPaymentApiHeaders,
  getStripePortalReturnUrl,
} from "@/utils/stripeConfig";
import { usePremiumAccess } from "./usePremiumAccess";

const ANDROID_PACKAGE = "com.codinghub.treeidentifier";

/**
 * Settings: open Stripe Customer Portal (web subscription) or store subscription pages (RevenueCat).
 */
export function useSubscriptionSettings() {
  const router = useRouter();
  const { stripeCustomerId, isSubscribed, hasPremium, loading } = usePremiumAccess();
  const [portalBusy, setPortalBusy] = useState(false);

  const openStripePortal = useCallback(async () => {
    const base = getPaymentApiBaseUrl();
    if (!base) {
      Alert.alert(
        "Configuration",
        "Set EXPO_PUBLIC_PAYMENT_API_URL to your payment API (same server as checkout)."
      );
      return;
    }
    setPortalBusy(true);
    try {
      const returnUrl = getStripePortalReturnUrl();
      const payload = { customerId: stripeCustomerId };
      if (returnUrl) payload.returnUrl = returnUrl;

      const headers = await getPaymentApiHeaders();
      const res = await fetch(`${base}/create-customer-portal-session`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || data?.hint || `Server error (${res.status})`);
      }
      const portalUrl = String(data.url).trim();
      if (!/^https:\/\//i.test(portalUrl)) {
        throw new Error("Invalid billing portal URL");
      }
      await WebBrowser.openBrowserAsync(portalUrl);
    } catch (e) {
      Alert.alert(
        "Billing portal",
        e instanceof Error
          ? e.message
          : "Could not open the billing portal. Enable Customer Portal in Stripe Dashboard → Settings → Billing → Customer portal, and ensure the payment server is running."
      );
    } finally {
      setPortalBusy(false);
    }
  }, [stripeCustomerId]);

  const openStoreSubscriptions = useCallback(async () => {
    const url =
      Platform.OS === "ios"
        ? "https://apps.apple.com/account/subscriptions"
        : `https://play.google.com/store/account/subscriptions?package=${ANDROID_PACKAGE}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) await Linking.openURL(url);
    else Alert.alert("Subscriptions", "Could not open subscription settings.");
  }, []);

  /** Primary action for "Manage subscription" row */
  const handleManageSubscription = useCallback(async () => {
    if (stripeCustomerId) {
      await openStripePortal();
    } else if (isSubscribed) {
      await openStoreSubscriptions();
    } else {
      router.push("/paywall");
    }
  }, [stripeCustomerId, isSubscribed, openStripePortal, openStoreSubscriptions, router]);

  return {
    loading,
    hasPremium,
    stripeCustomerId,
    isSubscribed,
    portalBusy,
    openStripePortal,
    openStoreSubscriptions,
    handleManageSubscription,
  };
}
