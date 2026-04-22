import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Text, TouchableOpacity, Animated, Image } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { maybeRequestReview } from "../../hook/maybeRequestReview";
import TopGradient from "../../components/TopGradient";
import { useRevenueCat } from "../../provider/RevenueCatProvider";
import { useInformation } from "@/src/context/InformationContext";
import { useAuth } from "@/src/context/AuthContext";
import { scannerColors as H } from "../../utils/scannerTheme";

const DEMO_HAZARD_LEVEL = 8;

function HazardSegments({ level, max = 10 }) {
  return (
    <View style={styles.segmentsRow}>
      {Array.from({ length: max }).map((_, i) => (
        <View
          key={String(i)}
          style={[
            styles.segment,
            {
              backgroundColor: i < level ? H.danger : H.dimBar,
              borderColor: i < level ? H.danger : H.border,
              opacity: i < level ? 1 : 0.55,
            },
          ]}
        />
      ))}
    </View>
  );
}

const Home = () => {
  const scrollY = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const router = useRouter();
  const { isSubscribed } = useRevenueCat();
  const { appConfig } = useInformation();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    maybeRequestReview();
  }, []);

  const handleScanPress = () => {
    if (authLoading) return;
    if (!user) {
      router.push("/(tabs)/me");
      return;
    }
    if (isSubscribed || appConfig?.app_data?.is_test) {
      router.push("/image");
      return;
    }
    router.push("/paywall");
  };

  const handle360Press = () => {
    if (authLoading) return;
    if (!user) {
      router.push("/(tabs)/me");
      return;
    }
    if (isSubscribed || appConfig?.app_data?.is_test) {
      router.push("/image");
      return;
    }
    router.push("/paywall");
  };

  const compactHeaderOpacity = scrollY.interpolate({
    inputRange: [50, 70],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const compactHeaderTranslateY = scrollY.interpolate({
    inputRange: [50, 110],
    outputRange: [-10, 0],
    extrapolate: "clamp",
  });

  const chips = [
    i18n.t("home_hazard_chips_cancer"),
    i18n.t("home_hazard_chips_dna"),
    i18n.t("home_hazard_chips_hormone"),
    i18n.t("home_hazard_chips_eu"),
  ];

  return (
    <View style={[styles.mainContainer, { backgroundColor: H.bg }]}>
      <TopGradient height={200} gradientColors={["#fecaca", "#fff1f2", "#ffffff"]} />

      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.compactHeaderWrap,
          {
            opacity: compactHeaderOpacity,
            transform: [{ translateY: compactHeaderTranslateY }],
          },
        ]}
      >
        <View
          style={[
            styles.compactHeader,
            {
              paddingTop: insets.top + 6,
              backgroundColor: H.panel,
              borderBottomColor: H.border,
            },
          ]}
        >
          <View style={styles.compactBrand}>
            <Image source={require("../../assets/logo-home.png")} style={styles.compactLogo} resizeMode="contain" />
          </View>
          <TouchableOpacity style={styles.compactButton} onPress={handleScanPress} activeOpacity={0.85}>
            <LinearGradient
              colors={[H.danger, "#b30029"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.compactButtonGradient}
            >
              <Ionicons name="camera" size={18} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 18 }]}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
        })}
        scrollEventThrottle={16}
      >
        <View style={styles.heroBlock}>
          <View style={styles.heroBrandRow}>
            <Image source={require("../../assets/logo-home.png")} style={styles.heroLogo} resizeMode="contain" />
          </View>
          <Text style={styles.heroHint}>{i18n.t("home_hazard_status")}</Text>

          <View style={styles.alertStrip}>
            <MaterialCommunityIcons name="alert-circle-outline" size={17} color={H.dangerMuted} />
            <Text style={styles.alertStripText}>{i18n.t("home_hazard_alert_strip")}</Text>
          </View>

          <Text style={styles.heroSubtitle}>{i18n.t("home_hazard_subtitle")}</Text>

          <Text style={styles.chipsLine}>{chips.join(" · ")}</Text>

          <View style={styles.reportCard}>
            <View style={styles.reportCardHeader}>
              <Text style={styles.reportCardLabel}>{i18n.t("home_hazard_scale_label")}</Text>
              <Text style={styles.reportCardHint}>{i18n.t("home_hazard_scale_hint")}</Text>
            </View>
            <HazardSegments level={DEMO_HAZARD_LEVEL} />
            <View style={styles.levelRow}>
              <Text style={styles.levelHuge}>
                {DEMO_HAZARD_LEVEL}
                <Text style={styles.levelSlash}> / 10</Text>
              </Text>
              <Text style={styles.demoCaption}>{i18n.t("home_hazard_demo_level")}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.heroCard, { backgroundColor: H.panel2, borderColor: H.border }]}>
          <View style={styles.heroActionsRow}>
            <TouchableOpacity style={styles.heroButton} onPress={handleScanPress} activeOpacity={0.85}>
              <LinearGradient colors={[H.danger, "#9f0028"]} style={styles.heroButtonIconWrap}>
                <Ionicons name="scan-outline" size={22} color="#fff" />
              </LinearGradient>
              <Text style={styles.heroButtonText}>{i18n.t("home_identify_button")}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.heroButton} onPress={handle360Press} activeOpacity={0.85}>
              <View style={[styles.heroButtonIconWrap, styles.heroIconDark]}>
                <Ionicons name="images-outline" size={20} color={H.muted} />
              </View>
              <Text style={styles.heroButtonText}>{i18n.t("home_button_360")}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.foodFactCard}>
            <Text style={styles.foodFactTitle}>Did you know?</Text>
            <Text style={styles.foodFactBody}>
              Many ultra-processed foods use multiple sugar names on labels. Scanning ingredients helps you spot them fast.
            </Text>
          </View>
        </View>
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  scrollContent: { padding: 16, gap: 18, paddingBottom: 34 },
  compactHeaderWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 20,
  },
  compactHeader: {
    borderBottomWidth: 1,
    minHeight: 56,
    paddingHorizontal: 16,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  compactBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  compactLogo: {
    width: 38,
    height: 38,
  },
  compactButton: {
    borderRadius: 12,
    width: 56,
    height: 42,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: H.dangerSoft,
  },
  compactButtonGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  heroBlock: {
    paddingBottom: 4,
  },
  heroBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  heroLogo: {
    width: 72,
    height: 72,
  },
  heroHint: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.6,
    color: H.muted,
    marginBottom: 12,
    textTransform: "uppercase",
  },
  alertStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 11,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: H.dangerSoft,
    backgroundColor: H.panel,
    marginBottom: 12,
  },
  alertStripText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: H.dangerMuted,
    lineHeight: 17,
  },
  heroSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: H.muted,
    marginBottom: 10,
  },
  chipsLine: {
    fontSize: 11,
    lineHeight: 16,
    color: H.muted,
    marginBottom: 14,
  },
  reportCard: {
    backgroundColor: H.panel,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: H.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 2,
  },
  reportCardHeader: {
    marginBottom: 8,
  },
  reportCardLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: H.text,
    textTransform: "uppercase",
  },
  reportCardHint: {
    fontSize: 11,
    color: H.muted,
    marginTop: 4,
  },
  segmentsRow: {
    flexDirection: "row",
    gap: 3,
    marginBottom: 10,
    marginTop: 6,
  },
  segment: {
    flex: 1,
    height: 8,
    borderRadius: 2,
    borderWidth: 1,
  },
  levelRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  levelHuge: {
    fontSize: 30,
    fontWeight: "800",
    color: H.danger,
    letterSpacing: -0.5,
  },
  levelSlash: {
    fontSize: 17,
    fontWeight: "600",
    color: H.muted,
  },
  demoCaption: {
    fontSize: 12,
    fontWeight: "600",
    color: H.muted,
    maxWidth: "48%",
    textAlign: "right",
  },
  heroCard: {
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  heroButton: {
    flex: 1,
    marginTop: 4,
    minHeight: 88,
    paddingHorizontal: 6,
    paddingVertical: 6,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  heroActionsRow: {
    marginTop: 2,
    flexDirection: "row",
    gap: 10,
  },
  foodFactCard: {
    marginTop: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: H.border,
    backgroundColor: H.panel,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  foodFactTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: H.danger,
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  foodFactBody: {
    fontSize: 12,
    lineHeight: 18,
    color: H.muted,
    fontWeight: "600",
  },
  heroButtonIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  heroIconDark: {
    backgroundColor: H.panel,
    borderWidth: 1,
    borderColor: H.border,
  },
  heroButtonText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.2,
    color: H.text,
    textAlign: "center",
  },
});

export default React.memo(Home);
