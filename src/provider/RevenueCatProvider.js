import { createContext, useContext, useEffect, useState } from "react";
import { InteractionManager, Linking, Platform } from "react-native";
import Purchases from "react-native-purchases";
import * as SecureStore from "expo-secure-store";
import { useAuth } from "../context/AuthContext";

/** Legacy RC id from older builds (`utils/functions`); merged once into the Supabase `Purchases` user */
const LEGACY_APP_USER_ID_KEY = "app_user_id";
const RC_LEGACY_MERGED_KEY = "rc_legacy_device_id_merged_v1";

// Use Expo public env vars so keys are managed from .env instead of hardcoded.
const API_KEY_IOS = process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY?.trim();
const API_KEY_ANDROID = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY?.trim();

const ENTITLEMENT_ID = "treeidentifier_subs"; // Must match exactly in RevenueCat

const RevenueCatContext = createContext();
export const useRevenueCat = () => useContext(RevenueCatContext);

function keyDebugPreview(value) {
  if (!value || typeof value !== "string") return "<missing>";
  if (value.length <= 8) return "<too-short>";
  return `${value.slice(0, 5)}...${value.slice(-4)}`;
}

function toDebugError(error) {
  return {
    code: error?.code ?? null,
    message: error?.message ?? String(error),
    underlyingErrorMessage: error?.underlyingErrorMessage ?? null,
    userInfoMessage:
      error?.userInfo?.message || error?.userInfo?.readableErrorCode || null,
  };
}

export const RevenueCatProvider = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [offerings, setOfferings] = useState(null); // always an array
  const [loading, setLoading] = useState(true);
  const [trialEligibility, setTrialEligibility] = useState({});
  const [customer, setCustomer] = useState(null);
  const [offres, setOffers] = useState([]);
  const [sdkConfigured, setSdkConfigured] = useState(false);

  const checkTrialEligibility = async (product) => {
    try {
      if (Platform.OS === "ios") {
        const eligibility =
          await Purchases.checkTrialOrIntroductoryPriceEligibility([
            product.identifier,
          ]);
        return eligibility[product.identifier]?.status === "INTRO_ELIGIBLE";
      } else {
        return (
          product?.subscriptionOptions?.some((opt) => opt.freePhase != null) ||
          false
        );
      }
    } catch (error) {
      console.error("Trial eligibility check error:", error);
      return false;
    }
  };

  const REVENUECAT_INIT_TIMEOUT_MS = 8000;

  const initRevenueCat = async () => {
    const timeoutId = setTimeout(() => {
      setLoading(false);
    }, REVENUECAT_INIT_TIMEOUT_MS);

    try {
      console.log("Initializing RevenueCat...");

      const apiKey = Platform.OS === "ios" ? API_KEY_IOS : API_KEY_ANDROID;
      console.log("[RevenueCat/Init] platform + key preview", {
        platform: Platform.OS,
        keyPreview: keyDebugPreview(apiKey),
        userId: user?.id ?? null,
      });
      if (!apiKey) {
        throw new Error(
          Platform.OS === "ios"
            ? "Missing EXPO_PUBLIC_REVENUECAT_IOS_API_KEY in .env"
            : "Missing EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY in .env"
        );
      }
      // Anonymous App User ID until we sync with Supabase via logIn / logOut
      await Purchases.configure({ apiKey });

      console.log("RevenueCat configured ✅");

      // Fetch offerings (does not depend on Supabase user)
      const fetchedOfferings = await Purchases.getOfferings();
      console.log("[RevenueCat/Offerings] fetched", {
        hasCurrent: !!fetchedOfferings?.current,
        availableCount: fetchedOfferings?.current?.availablePackages?.length ?? 0,
      });

      if (fetchedOfferings?.current?.availablePackages?.length > 0) {
        const packages = fetchedOfferings.current.availablePackages;
        console.log("Available packages:", packages);
        console.log(
          "[RevenueCat/Offerings] package ids",
          packages.map((pkg) => ({
            identifier: pkg.identifier,
            productId: pkg.product?.identifier ?? null,
            packageType: pkg.packageType,
            priceString: pkg.product?.priceString ?? null,
          }))
        );
        setOffers(packages);
        const eligibilityChecks = {};
        for (const pkg of packages) {
          eligibilityChecks[pkg.identifier] = await checkTrialEligibility(
            pkg.product
          );
        }

        setTrialEligibility(eligibilityChecks);
        setOfferings(packages);
      } else {
        console.warn("No current offerings found in RevenueCat.");
        setOfferings(null);
      }

      setSdkConfigured(true);
    } catch (error) {
      console.error("Erreur RevenueCat :", error);
      console.error("[RevenueCat/Init] detailed error", toDebugError(error));
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  useEffect(() => {
    InteractionManager.runAfterInteractions(() => {
      initRevenueCat();
    });
  }, []);

  // Tie entitlements to the logged-in Supabase user; on sign-out, use a fresh anonymous RC user
  useEffect(() => {
    if (!sdkConfigured || authLoading) return undefined;

    let cancelled = false;

    const syncPurchasesIdentity = async () => {
      try {
        let customerInfo;
        if (user?.id) {
          console.log("[RevenueCat/Identity] logIn start", { userId: user.id });
          const merged = await SecureStore.getItemAsync(RC_LEGACY_MERGED_KEY);
          const legacyId = await SecureStore.getItemAsync(LEGACY_APP_USER_ID_KEY);
          const shouldMergeLegacy =
            legacyId &&
            legacyId !== user.id &&
            merged !== "1";

          if (shouldMergeLegacy) {
            try {
              console.log("[RevenueCat/Identity] merging legacy id", {
                legacyIdPreview: legacyId ? `${legacyId.slice(0, 4)}...` : null,
              });
              await Purchases.logIn(legacyId);
              ({ customerInfo } = await Purchases.logIn(user.id));
              await SecureStore.setItemAsync(RC_LEGACY_MERGED_KEY, "1");
            } catch (mergeErr) {
              console.error("RevenueCat legacy profile merge:", mergeErr);
              ({ customerInfo } = await Purchases.logIn(user.id));
            }
          } else {
            ({ customerInfo } = await Purchases.logIn(user.id));
          }
        } else {
          console.log("[RevenueCat/Identity] no user, logOut to anonymous");
          ({ customerInfo } = await Purchases.logOut());
        }
        if (cancelled) return;
        console.log("[RevenueCat/Identity] customer info synced", {
          hasCustomerInfo: !!customerInfo,
          appUserId: customerInfo?.originalAppUserId ?? null,
          activeEntitlements: Object.keys(customerInfo?.entitlements?.active ?? {}),
        });
        setCustomer(customerInfo);
        setIsSubscribed(!!customerInfo.entitlements.active[ENTITLEMENT_ID]);
      } catch (error) {
        console.error("RevenueCat identity sync:", error);
        console.error("[RevenueCat/Identity] detailed error", toDebugError(error));
        try {
          const customerInfo = await Purchases.getCustomerInfo();
          if (cancelled) return;
          console.log("[RevenueCat/Identity] fallback getCustomerInfo", {
            hasCustomerInfo: !!customerInfo,
            appUserId: customerInfo?.originalAppUserId ?? null,
            activeEntitlements: Object.keys(customerInfo?.entitlements?.active ?? {}),
          });
          setCustomer(customerInfo);
          setIsSubscribed(!!customerInfo.entitlements.active[ENTITLEMENT_ID]);
        } catch (_) {
          /* noop */
        }
      }
    };

    syncPurchasesIdentity();
    return () => {
      cancelled = true;
    };
  }, [sdkConfigured, authLoading, user?.id]);

  const purchaseSubscription = async (packageToBuy) => {
    try {
      // Web Billing: packages tied to RC Web products may expose webCheckoutUrl; native IAP needs store-linked products in RevenueCat.
      const purchaseInfo = await Purchases.purchasePackage(packageToBuy);
      const isActive =
        !!purchaseInfo.customerInfo.entitlements.active[ENTITLEMENT_ID];
      setIsSubscribed(isActive);
      return isActive;
    } catch (error) {
      console.error("Erreur d'achat :", error);
      return false;
    }
  };

  const restorePurchases = async () => {
    try {
      const customerInfo = await Purchases.restorePurchases();
      const isActive = !!customerInfo.entitlements.active[ENTITLEMENT_ID];
      setIsSubscribed(isActive);
      alert(
        isActive
          ? "Restoration successful! You are now subscribed."
          : "No active subscription found. Please purchase a subscription."
      );
      return isActive;
    } catch (error) {
      console.error("Erreur lors de la restauration :", error);
      alert("Failed to restore purchases. Please try again later.");
      return false;
    }
  };

  const handlePresentCodeSheet = async () => {
    if (Platform.OS === 'ios') {
      const url = `https://apps.apple.com/redeem?ctx=offercodes&id=6746264573`;
      await Linking.openURL(url);
    }
  };

  return (
    <RevenueCatContext.Provider
      value={{
        isSubscribed,
        offerings,
        customer,
        loading,
        purchaseSubscription,
        restorePurchases,
        trialEligibility,
        handlePresentCodeSheet,
        offres,
      }}
    >
      {children}
    </RevenueCatContext.Provider>
  );
};
