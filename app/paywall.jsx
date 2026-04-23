import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSubscription } from '@/src/hook/useSubscription'; // Chemin de ton ancien hook
import { useTheme } from '@/src/context/ThemeContext';
import { openPrivacyPolicy, openTermsOfUse } from "@/utils/functions";
import { Platform } from "react-native";

const { width, height } = Dimensions.get('window');

const CONFETTI_COUNT = 40;
const SCREEN_FALL_HEIGHT = 1000;

export default function SubscriptionPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  // Logique de ton ancien paywall
  const {
    selectedPlan,
    setSelectedPlan,
    plans,
    offerings,
    loading,
    stripePurchasing,
    handlePurchase,
    handleRestore,
    getSubscribeButtonText,
    onPresentCode,
    i18n
  } = useSubscription();

  // États pour le nouveau design (Promo)
  const [promoCode, setPromoCode] = useState('');
  const [isPromoActive, setIsPromoActive] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  // --- Animation Confettis ---
  const confettiPieces = useMemo(() =>
    Array.from({ length: CONFETTI_COUNT }).map((_, index) => ({
      id: index,
      left: `${(index * 17) % 100}%`,
      size: 3 + (index % 4),
      heightRatio: 1.5 + (index % 3) * 0.4,
      color: ['#A855F7', '#3b82f6', '#22c55e', '#f97316', '#eab308'][index % 5],
    })), []
  );

  const confettiAnimations = useRef(
    Array.from({ length: CONFETTI_COUNT }).map(() => ({
      x: new Animated.Value(0),
      y: new Animated.Value(-80),
      rot: new Animated.Value(0),
      opacity: new Animated.Value(0),
    }))
  ).current;

  const launchConfetti = () => {
    confettiAnimations.forEach((anim, index) => {
      anim.y.setValue(-50);
      anim.opacity.setValue(0);
      const delay = Math.random() * 500;
      const duration = 2000 + Math.random() * 1000;

      Animated.parallel([
        Animated.timing(anim.y, { toValue: SCREEN_FALL_HEIGHT, duration, delay, easing: Easing.bezier(0.1, 0.5, 0.3, 1), useNativeDriver: true }),
        Animated.timing(anim.rot, { toValue: 5, duration, delay, useNativeDriver: true }),
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim.opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
          Animated.delay(duration - 500),
          Animated.timing(anim.opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        ])
      ]).start();
    });
  };

  const applyPromoCode = () => {
    onPresentCode();
  };

  const featureKeys = [
    "paywall_feature1",
    "paywall_feature2",
    "paywall_feature3",
    "paywall_feature4",
    "paywall_feature5",
    "paywall_feature6",
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 20 }]}>
      {/* Layer Confettis */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {confettiPieces.map((piece, index) => (
          <Animated.View
            key={piece.id}
            style={[
              styles.confettiPiece,
              {
                left: piece.left,
                width: piece.size,
                height: piece.size * piece.heightRatio,
                backgroundColor: piece.color,
                opacity: confettiAnimations[index].opacity,
                transform: [
                  { translateY: confettiAnimations[index].y },
                  { rotate: confettiAnimations[index].rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }
                ],
              },
            ]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View>
          
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.headerRow}>
            <Pressable onPress={() => router.replace("/(tabs)")} style={[styles.closeButton, { borderColor: colors.border }]}>
              <Ionicons name="close" size={20} color={colors.foreground} />
            </Pressable>
            <Pressable onPress={handleRestore}>
              <Text style={[styles.restoreText, { color: colors.mutedForeground }]}>{i18n.t("paywall_restore")}</Text>
            </Pressable>
          </View>

          <Text style={[styles.topTitle, { color: colors.foreground }]}>{i18n.t("paywall_unlock_title")}</Text>

          {/* Benefits Section */}
          <View style={[styles.benefitsCard, { borderColor: colors.border, backgroundColor: isDark ? "#181820" : "#fafafa" }]}>
            {featureKeys.map((featureKey) => (
              <View key={featureKey} style={styles.benefitItem}>
                <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
                <Text style={[styles.benefitText, { color: colors.foreground }]}>
                  {i18n.t(featureKey)}
                </Text>
              </View>
            ))}
          </View>

          {Platform.OS === "ios" &&
            <View style={[styles.promoContainer, { backgroundColor: isDark ? '#9494bb' : '#eceef3' }]}>
              
              <Pressable 
                onPress={applyPromoCode}
                style={[styles.applyButton]}
              >
                <Text style={styles.applyButtonText}>{i18n.t("paywall_apply")}</Text>
              </Pressable>
            </View>
          }

          {/* Plans Section */}
          <View style={styles.planCards}>
            {loading ? (
               <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 20 }} />
            ) : (
              <>
                {/* Plan Annuel */}
                {plans.yearly && (
                  <Pressable
                    onPress={() => setSelectedPlan('yearly')}
                    style={[
                      styles.planCard,
                      { borderColor: colors.border },
                      selectedPlan === 'yearly' && { borderColor: colors.primary, backgroundColor: isDark ? 'rgba(168,85,247,0.1)' : '#f5f3ff' }
                    ]}
                  >
                    <View style={styles.planCardLeft}>
                      <Text style={[styles.planCardDuration, { color: colors.foreground }]}>{i18n.t("paywall_12_months")}</Text>
                    </View>
                    <Text style={[styles.planCardMonthly, { color: colors.foreground }]}>
                      {plans.yearly?.price
                        ? `${plans.yearly.price}/${i18n.t("paywall_year")}`
                        : "—"}
                    </Text>
                    <View style={styles.popularBadge}>
                      <Text style={styles.popularBadgeText}>{i18n.t("paywall_most_popular")}</Text>
                    </View>
                  </Pressable>
                )}

                {/* Plan Mensuel */}
                {plans.monthly && (
                  <Pressable
                    onPress={() => setSelectedPlan('monthly')}
                    style={[
                      styles.planCard,
                      { borderColor: colors.border },
                      selectedPlan === 'monthly' && { borderColor: colors.primary, backgroundColor: isDark ? 'rgba(168,85,247,0.1)' : '#f5f3ff' }
                    ]}
                  >
                    <View style={styles.planCardLeftSingleLine}>
                      <Text style={[styles.planCardDuration, { color: colors.foreground }]}>{i18n.t("paywall_1_month")}</Text>
                    </View>
                    <Text style={[styles.planCardMonthly, { color: colors.foreground }]}>
                      {plans.monthly?.price
                        ? `${plans.monthly.price}${i18n.t("paywall_per_month")}`
                        : "—"}
                    </Text>
                  </Pressable>
                )}
              </>
            )}
          </View>

          {/* Action Button */}
          <Pressable 
            disabled={loading || stripePurchasing}
            style={[
              styles.primaryButton,
              { backgroundColor: colors.primary },
              (loading || stripePurchasing) && { opacity: 0.75 },
            ]} 
            onPress={handlePurchase}
          >
            {stripePurchasing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>{getSubscribeButtonText()}</Text>
            )}
          </Pressable>

          <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>{i18n.t("paywall_cancel_anytime")}</Text>

          <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>
            {(i18n.t("paywall_indication_text")).toString().replace("${plan}$", selectedPlan === "yearly" ? (plans.yearly?.price || "") : (plans.monthly?.price || ""))}
          </Text>

          {/* Footer Links */}
          <View style={styles.footerLinks}>
            <Pressable onPress={openTermsOfUse}><Text style={styles.linkText}>{i18n.t("paywall_terms")}</Text></Pressable>
            <Pressable onPress={openPrivacyPolicy}><Text style={styles.linkText}>{i18n.t("paywall_policy")}</Text></Pressable>
          </View>
        </View>
        
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  confettiPiece: { position: 'absolute', top: -20, borderRadius: 2 },
  content: { flex: 1, paddingHorizontal: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  closeButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  restoreText: { textDecorationLine: 'underline', fontSize: 14 },
  topTitle: { marginTop: 8, textAlign: 'center', fontSize: 24, fontWeight: '800' },
  benefitsCard: { marginTop: 14, borderRadius: 16, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 14, gap: 10 },
  benefitItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  benefitText: { flex: 1, fontSize: 15, lineHeight: 22, fontWeight: '600' },
  mockupCloudyGradient: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 80 },
  promoContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, padding: 8, height: 56 },
  promoInput: { flex: 1, borderRadius: 10, paddingHorizontal: 12, height: '100%', fontSize: 15 },
  applyButton: { borderRadius: 10, borderColor: "#00000050", borderWidth: 1, paddingHorizontal: 16, flex: 1, justifyContent: 'center', height: '100%' },
  applyButtonText: { color: '#000', fontSize: 16, textAlign: "center" },
  appliedPromoContainer: { height: 56, borderRadius: 14, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1 },
  appliedPromoLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  appliedPromoText: { fontSize: 14, fontWeight: '800' },
  changePromoText: { color: '#1d1d2e', fontSize: 13, fontWeight: '700', textDecorationLine: 'underline' },
  promoError: { color: '#ef4444', fontSize: 12, marginTop: 4, textAlign: 'center' },
  planCards: { gap: 10, marginVertical: 20 },
  planCard: { borderRadius: 16, borderWidth: 2, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', position: 'relative' },
  planCardLeft: { flex: 1 },
  planCardDuration: { fontSize: 16, fontWeight: '800' },
  planCardMetaRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 2 },
  planCardStrike: { fontSize: 12, color: '#9ca3af', textDecorationLine: 'line-through' },
  planCardMetaText: { fontSize: 14, fontWeight: '800' },
  planCardMonthly: { fontSize: 18, fontWeight: '800' },
  planCardLeftSingleLine: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  planCardDot: { color: '#9ca3af' },
  planCardMetaStrong: { fontSize: 14, fontWeight: '700' },
  popularBadge: { position: 'absolute', top: -12, right: 15, backgroundColor: '#1d1d2e', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  popularBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  primaryButton: { borderRadius: 100, paddingVertical: 18, alignItems: 'center' },
  primaryButtonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  cancelText: { marginTop: 12, textAlign: 'center', fontSize: 14 },
  footerLinks: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 20 },
  linkText: { fontSize: 12, color: '#9ca3af', textDecorationLine: 'underline' }
});