import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { useTranslation } from '../context/TranslationContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import {
  pollStripeSubscriptionActive,
  fetchStripeSubscriptionRow,
  isStripeSubscriptionAccessActive,
} from '../lib/stripeSubscriptionStatus';
import { useRevenueCat } from '../provider/RevenueCatProvider';
import { useI18n } from './usei18n';
import { useStripePaywall } from './useStripePaywall';
import {
  getShouldUseStripeBillingAsync,
  prefetchBillingRouteOnce,
} from '../lib/billingRoute';

export const useSubscription = () => {
  const [selectedPlan, setSelectedPlan] = useState('yearly');
  const [nativePurchaseBusy, setNativePurchaseBusy] = useState(false);
  const router = useRouter();
  const { user } = useAuth();
  
  const { offerings, loading, handlePresentCodeSheet, restorePurchases, isSubscribed, purchaseSubscription } = useRevenueCat();
  const { paySubscription, busy: stripePurchasing } = useStripePaywall();
  const purchaseBusy = stripePurchasing || nativePurchaseBusy;
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);

  useEffect(() => {
    prefetchBillingRouteOnce();
  }, []);

  // If Supabase already shows active Stripe sub (or RevenueCat entitlement), leave paywall.
  useEffect(() => {
    let cancelled = false;

    const syncPremium = async () => {
      let stripeOk = false;
      const useStripeCheckout = await getShouldUseStripeBillingAsync();
      if (user?.id && useStripeCheckout) {
        const row = await fetchStripeSubscriptionRow(supabase, user.id);
        stripeOk = isStripeSubscriptionAccessActive(row);
      }
      if (cancelled) return;

      if (isSubscribed || stripeOk) {
        router.replace("/(tabs)");
      }
    };

    syncPremium();
    return () => {
      cancelled = true;
    };
  }, [isSubscribed, user?.id]);

  // Récupération des packages
  const monthlyPackage = offerings?.find(pkg => pkg.packageType === "MONTHLY") || null;
  const yearlyPackage = offerings?.find(pkg => pkg.packageType === "ANNUAL") || null;

  // Calcul du texte de la période d'essai
  const getTrialText = (pkg) => {
    if (Platform.OS === "ios") {
      const introPrice = pkg.product.introPrice;
      if (!introPrice || introPrice.price !== 0) return null;

      const period = introPrice.periodNumberOfUnits;
      const unit = introPrice.periodUnit;

      let days;
      if (unit === "DAY") {
        days = period.toString();
      } else if (unit === "WEEK") {
        days = (period * 7).toString();
      } else if (unit === "MONTH") {
        days = (period * 30).toString();
      } else {
        return null;
      }

      return {
        days,
        text: i18n.t("paywall_trial_days").toString().replace("${trialdays}$", days)
      };
    } else {
      const trialOption = pkg.product.subscriptionOptions?.find(
        (option) => option.freePhase !== null
      );
      if (!trialOption?.freePhase) return null;

      const period = trialOption.freePhase.billingPeriod.iso8601;

      const days = period === 'P3D' ? '3' : 
                  period === 'P7D' ? '7' : 
                  period === 'P1W' ? '7' :
                  period === 'P1M' ? '30' : null;

      return days ? {
        days: days || '3',
        text: i18n.t("paywall_trial_days").toString().replace("${trialdays}$", days)
      } : null;
    }
  };

  // Plans formatés
  const plans = {
    monthly: monthlyPackage
      ? {
          title: monthlyPackage.product.title,
          price: monthlyPackage.product.priceString,
          trial: getTrialText(monthlyPackage),
        }
      : {
          title: i18n.t("paywall_1_month"),
          price: "",
          trial: null,
        },
    yearly: yearlyPackage
      ? {
          title: yearlyPackage.product.title,
          price: yearlyPackage.product.priceString,
          trial: getTrialText(yearlyPackage),
          pricePerMonth: yearlyPackage.product.pricePerMonthString,
        }
      : {
          title: i18n.t("paywall_12_months"),
          price: "",
          trial: null,
          pricePerMonth: "",
        },
  };

  useEffect(() => {
    const yearlyPrice = plans.yearly?.price;
    const monthlyPrice = plans.monthly?.price;
    const hasYearlyPackage = !!yearlyPackage;
    const hasMonthlyPackage = !!monthlyPackage;

    if (loading) {
      console.log("[Paywall/Prices] waiting for offerings...", {
        loading,
        offeringsCount: Array.isArray(offerings) ? offerings.length : 0,
      });
      return;
    }

    if (!hasYearlyPackage || !hasMonthlyPackage) {
      console.log("[Paywall/Prices] package missing -> fallback may render", {
        hasYearlyPackage,
        hasMonthlyPackage,
        availablePackageTypes: Array.isArray(offerings)
          ? offerings.map((pkg) => pkg?.packageType)
          : [],
      });
    }

    if (!yearlyPrice || !monthlyPrice) {
      console.log("[Paywall/Prices] empty price string -> fallback rendering", {
        yearlyPrice: yearlyPrice ?? null,
        monthlyPrice: monthlyPrice ?? null,
        yearlyProductId: yearlyPackage?.product?.identifier ?? null,
        monthlyProductId: monthlyPackage?.product?.identifier ?? null,
      });
      return;
    }

    console.log("[Paywall/Prices] prices ready", {
      yearlyPrice,
      monthlyPrice,
      yearlyProductId: yearlyPackage?.product?.identifier ?? null,
      monthlyProductId: monthlyPackage?.product?.identifier ?? null,
    });
  }, [loading, offerings, plans.yearly?.price, plans.monthly?.price, yearlyPackage, monthlyPackage]);

  // Monthly: always native IAP. Yearly: Stripe for all countries.
  const handlePurchase = async () => {
    console.log("[Paywall/Purchase] pressed", {
      selectedPlan,
      purchaseBusy,
      hasUser: !!user?.id,
      hasMonthlyPackage: !!monthlyPackage,
      hasYearlyPackage: !!yearlyPackage,
    });
    if (selectedPlan !== "yearly" && selectedPlan !== "monthly") return;
    if (purchaseBusy) return;

    const purchaseNativeIap = async (pkg) => {
      if (!pkg) {
        Alert.alert(
          "Unavailable",
          "Subscription products are not available. Try again in a moment."
        );
        return;
      }
      setNativePurchaseBusy(true);
      try {
        const ok = await purchaseSubscription(pkg);
        if (ok) {
          router.replace("/(tabs)");
        }
      } catch {
        /* native purchase failed */
      } finally {
        setNativePurchaseBusy(false);
      }
    };

    if (selectedPlan === "monthly") {
      console.log("[Paywall/Purchase] routing monthly -> native IAP");
      await purchaseNativeIap(monthlyPackage);
      return;
    }

    const useStripeCheckout = await getShouldUseStripeBillingAsync();
    console.log("[Paywall/Purchase] yearly route decision", {
      useStripeCheckout,
    });

    if (useStripeCheckout) {
      try {
        console.log("[Paywall/Purchase] starting Stripe yearly checkout");
        const ok = await paySubscription("yearly");
        console.log("[Paywall/Purchase] Stripe yearly result", { ok });
        if (ok) {
          router.replace("/(tabs)");
          if (user?.id) {
            void pollStripeSubscriptionActive(supabase, user.id);
          }
        }
      } catch {
        /* Stripe purchase failed */
      }
      return;
    }

    await purchaseNativeIap(yearlyPackage);
  };

  // Gestion de la restauration
  const handleRestore = async () => {
    try {
      const active = await restorePurchases();
      if (active) {
        router.replace("/(tabs)");
      } else {
        router.replace('/paywall');
      }
    } catch {
      /* restore failed */
    }
  };

  const onPresentCode = async (promoCode) => {
    await handlePresentCodeSheet(promoCode);
  }

  // Texte du bouton d'abonnement
  const getSubscribeButtonText = () => {
    const plan = selectedPlan === "yearly" ? plans.yearly : plans.monthly;
    if (!plan) return i18n.t("paywall_subscribe");

    if (plan.trial) {
      return i18n.t("paywall_trial").replace("${trialdays}$", plan.trial.days);
    }

    return i18n.t("paywall_subscribe");
  };

  return {
    selectedPlan,
    setSelectedPlan,
    plans,
    offerings,
    loading,
    /** True while Stripe sheet or RevenueCat purchase is in progress */
    stripePurchasing: purchaseBusy,
    handlePurchase,
    handleRestore,
    getSubscribeButtonText,
    onPresentCode,
    i18n
  };
};