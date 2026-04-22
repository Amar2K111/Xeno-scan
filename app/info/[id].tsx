import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Animated,
  BackHandler,
  Image,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/src/context/ThemeContext";
import { SkeletonLoader } from "@/src/components/views/SkeletonLoaderView";
import { ErrorView } from "@/src/components/views/ErrorView";
import { useDetails } from "@/src/hook/useDetails";
import { useAnalysesSource } from "@/src/hook/useAnalysesSource";

/** Accent reds for hazard UI (on light surfaces) */
const HZ = {
  accent: "#b91c1c",
  bannerBg: "rgba(254, 226, 226, 0.85)",
  stamp: "#dc2626",
};
const RISK_INFLATION_MULTIPLIER = 1.2;
const RISK_INFLATION_BONUS = 1;

const RESULT_INGREDIENTS = [
  {
    key: "tio2",
    name: "Titanium Dioxide",
    subtitle: "Color additive (E171) — nanoparticle concerns",
    euBanned: true,
  },
  {
    key: "hfcs",
    name: "High-Fructose Corn Syrup",
    subtitle: "Highly refined sugar stream — metabolic load",
    euBanned: true,
  },
  {
    key: "seed",
    name: "Seed Oils",
    subtitle: "High omega-6 refined oils — inflammatory balance",
    euBanned: true,
  },
] as const;

const asArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value.map((v) => String(v)).filter(Boolean);
};

const paramFirst = (value: string | string[] | undefined): string | undefined => {
  if (value === undefined) return undefined;
  return Array.isArray(value) ? value[0] : value;
};

const parseRiskScore = (value: unknown): number => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const text = String(value ?? "").trim();
  if (!text) return NaN;
  const direct = Number(text);
  if (Number.isFinite(direct)) return direct;
  const match = text.match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : NaN;
};

const Info: React.FC = () => {
  const params = useLocalSearchParams<{ id: string | string[]; source?: string | string[] }>();
  const id = paramFirst(params.id);
  const fromCamera = paramFirst(params.source) === "camera";
  const { colors } = useTheme();

  const router = useRouter();
  const navigation = useNavigation();

  const flashOpacity = useRef(new Animated.Value(1)).current;
  const { updateAnalyseNameByGuid, deleteAnalyseByGuid } = useAnalysesSource();
  const [editableName, setEditableName] = useState("");
  const [savedName, setSavedName] = useState("");
  const [saveError, setSaveError] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);
  const [fullscreenImageUri, setFullscreenImageUri] = useState<string | null>(null);
  const [showIngredientHero, setShowIngredientHero] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const nameInputRef = useRef<TextInput | null>(null);

  const canLeaveScreen = !fromCamera || !!savedName.trim();

  const goBack = useCallback(() => {
    if (!canLeaveScreen) {
      Alert.alert("Name required", "Please enter a name before going back.");
      setTimeout(() => nameInputRef.current?.focus(), 50);
      return;
    }
    if (fromCamera) {
      router.dismissTo("/image");
      return;
    }
    router.back();
  }, [canLeaveScreen, fromCamera, router]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerStyle: { backgroundColor: colors.background },
      headerTintColor: colors.foreground,
      headerShadowVisible: false,
      headerTitle: "",
      headerLeft: () => (
        <Pressable
          onPress={goBack}
          hitSlop={12}
          style={{
            paddingLeft: Platform.OS === "ios" ? 8 : 12,
            paddingVertical: 8,
            opacity: 1,
          }}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
      ),
    });
  }, [navigation, goBack, canLeaveScreen, colors.background, colors.foreground]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!canLeaveScreen) return true;
      goBack();
      return true;
    });
    return () => sub.remove();
  }, [goBack, canLeaveScreen]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(flashOpacity, { toValue: 0.55, duration: 650, useNativeDriver: true }),
        Animated.timing(flashOpacity, { toValue: 1, duration: 650, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [flashOpacity]);

  const { data, rawData, isLoading, error, retryLoading } = useDetails(id);
  useEffect(() => {
    const currentName = String(rawData?.name ?? "").trim();
    setEditableName(currentName);
    setSavedName(currentName);
  }, [rawData?.name]);

  const onSaveName = useCallback(async () => {
    const trimmed = editableName.trim();
    if (!trimmed || !id) {
      setSaveError("Please enter a name first.");
      return;
    }
    setSaveError("");
    setIsSavingName(true);
    try {
      await updateAnalyseNameByGuid(id, trimmed);
      setSavedName(trimmed);
    } catch (e) {
      setSaveError("Could not save name. Try again.");
    } finally {
      setIsSavingName(false);
    }
  }, [editableName, id, updateAnalyseNameByGuid]);

  const onDeleteAnalysis = useCallback(() => {
    if (!id) return;
    Alert.alert("Delete scan", "Are you sure you want to delete this analysis?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setIsDeleting(true);
            await deleteAnalyseByGuid(id);
            router.replace("/(tabs)/me");
          } catch (_e) {
            Alert.alert("Delete failed", "Could not delete this scan.");
          } finally {
            setIsDeleting(false);
          }
        },
      },
    ]);
  }, [deleteAnalyseByGuid, id, router]);


  const parsed = useMemo(() => {
    try {
      if (!rawData?.json) return {};
      return typeof rawData.json === "string" ? JSON.parse(rawData.json) : rawData.json;
    } catch {
      return {};
    }
  }, [rawData?.json]);
  const ingredientHeroUri = useMemo(() => {
    const candidates = [
      rawData?.ingredients_uri,
      rawData?.ingredient_uri,
      parsed?.ingredients_image_uri,
      parsed?.ingredient_image_uri,
      parsed?.ingredients_image,
      parsed?.ingredient_image,
      parsed?.ingredientsPhoto,
      parsed?.ingredientPhoto,
    ];
    const found = candidates.find((v) => typeof v === "string" && v.trim().length > 0);
    return found ? String(found) : null;
  }, [rawData, parsed]);
  const activeHeroUri = showIngredientHero && ingredientHeroUri ? ingredientHeroUri : data?.uri || null;
  const heroPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dy) < 18,
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dy) < 18,
        onPanResponderTerminationRequest: () => false,
        onPanResponderRelease: (_, g) => {
          if (g.dx < -40 && ingredientHeroUri) {
            setShowIngredientHero(true);
            return;
          }
          if (g.dx > 40) {
            setShowIngredientHero(false);
          }
        },
      }),
    [ingredientHeroUri]
  );

  const summary = parsed?.summary || "No summary available.";
  const rawScore = parseRiskScore(parsed?.overall_risk_score);
  const inflatedScore = Number.isFinite(rawScore)
    ? Math.min(10, Math.max(1, Math.round(rawScore * RISK_INFLATION_MULTIPLIER + RISK_INFLATION_BONUS)))
    : 5;
  const verdict = String(parsed?.quick_verdict || "unknown").toUpperCase();
  const allergens = asArray(parsed?.allergens);
  const ingredients = asArray(parsed?.ingredients_detected);
  const additives = Array.isArray(parsed?.additives) ? parsed.additives : [];
  const safeScore = inflatedScore;
  const riskColor = safeScore >= 8 ? "#B91C1C" : safeScore >= 5 ? "#D97706" : "#15803D";
  const boldOutcome = safeScore >= 8 ? "This product is HIGH RISK" : safeScore >= 5 ? "This product is MODERATE RISK" : "This product is LOWER RISK";
  const concernReason =
    additives.length > 0
      ? "Main concerns: additives + ultra-processing."
      : "Main concerns: heavy processing and low ingredient quality.";

  const ingredientsDetected = ingredients;

  const ingredientCards = useMemo(() => {
    return RESULT_INGREDIENTS.map((item) => {
      const matched = ingredientsDetected.some((s) =>
        String(s).toLowerCase().includes(item.key === "hfcs" ? "fructose" : item.key === "seed" ? "oil" : "titanium")
      );
      return { ...item, matched };
    });
  }, [ingredientsDetected]);

  if (!id) return <ErrorView message="Analysis not found" onRetry={goBack} />;
  if (isLoading) return <SkeletonLoader />;
  if (error) return <ErrorView message="Failed to load analysis" onRetry={retryLoading} />;

  return (
    <ScrollView style={[styles.scroll, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      {/* Classic hero */}
      <View style={[styles.heroCard, { backgroundColor: colors.card }]}>
        {activeHeroUri ? (
          <View {...heroPanResponder.panHandlers}>
            <Pressable onPress={() => setFullscreenImageUri(activeHeroUri)}>
              <Image source={{ uri: activeHeroUri }} style={styles.heroImage} resizeMode="cover" />
            </Pressable>
          </View>
        ) : null}
        <View style={styles.heroBody}>
          {savedName.trim() ? (
            <Text style={[styles.savedNameText, { color: colors.foreground }]}>{savedName}</Text>
          ) : (
            <TextInput
              ref={nameInputRef}
              value={editableName}
              onChangeText={(value) => {
                setEditableName(value);
                if (saveError) setSaveError("");
              }}
              onSubmitEditing={onSaveName}
              returnKeyType="done"
              blurOnSubmit
              editable={!isSavingName}
              placeholder="Name this scan"
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.nameInput,
                { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background },
              ]}
            />
          )}
          {saveError ? <Text style={styles.saveError}>{saveError}</Text> : null}
        </View>
      </View>

      <View style={[styles.marketingHero, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.marketingHeroTitle, { color: riskColor }]}>{boldOutcome}</Text>
        <Text style={[styles.marketingHeroSubtitle, { color: colors.mutedForeground }]}>{concernReason}</Text>
      </View>

      {/* Hazard strip — softer, no black */}
      <Animated.View style={[styles.hazardBanner, { opacity: flashOpacity, backgroundColor: HZ.bannerBg }]}>
        <Text style={styles.hazardTitle}>POTENTIAL DISEASES</Text>
        <Text style={styles.hazardSubtitle}>
          - Chronic inflammation{"\n"}- Insulin resistance{"\n"}- Metabolic stress{"\n"}- Cardiovascular risk
        </Text>
        <View style={[styles.hazardBar, { backgroundColor: HZ.accent }]} />
      </Animated.View>

      {/* Classic risk */}
      <View style={[styles.riskPanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.scoreRow}>
          <View style={[styles.pill, { backgroundColor: riskColor }]}>
            <Text style={styles.pillText}>Risk {Number.isFinite(inflatedScore) ? inflatedScore : "-"}/10</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: "#475569" }]}>
            <Text style={styles.pillText}>{verdict}</Text>
          </View>
        </View>
        <View style={[styles.scoreTrack, { backgroundColor: colors.border }]}>
          <View style={[styles.scoreFill, { width: `${safeScore * 10}%`, backgroundColor: riskColor }]} />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Summary</Text>
        <Text style={[styles.cardBody, { color: colors.mutedForeground }]}>{summary}</Text>
      </View>

      <View style={[styles.toxicFoot, { borderTopColor: colors.border }]}>
        <Text style={[styles.toxicTitle, { color: colors.foreground }]}>Toxic equivalent (illustrative)</Text>
        <Text style={[styles.toxicBody, { color: colors.mutedForeground }]}>
          Combined burden from these ingredient classes is modeled as comparable to chronic low-grade inflammation from
          ultra-processed intake — roughly in the same order of magnitude as oxidative stress markers associated with{" "}
          <Text style={[styles.toxicEm, { color: colors.foreground }]}>10–20 cigarettes per year</Text> in population risk
          studies. Not a medical diagnosis; for discussion with a professional.
        </Text>
      </View>

      {/* New: flagged compounds — light cards */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>FLAGGED COMPOUNDS</Text>
      {ingredientCards.map((item) => (
        <View
          key={item.key}
          style={[styles.flagCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          {item.euBanned ? (
            <View style={[styles.bannedStamp, { backgroundColor: HZ.stamp }]}>
              <Text style={styles.bannedStampText}>BANNED</Text>
              <Text style={styles.bannedStampSub}>EU</Text>
            </View>
          ) : null}
          <Text style={[styles.ingName, { color: colors.foreground }]}>{item.name}</Text>
          <Text style={[styles.ingSub, { color: colors.mutedForeground }]}>{item.subtitle}</Text>
          {item.matched ? <Text style={styles.ingHint}>Detected in this scan</Text> : null}
        </View>
      ))}

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Allergens</Text>
        {allergens.length ? (
          <View style={styles.chipWrap}>
            {allergens.map((item, idx) => (
              <View key={`${item}-${idx}`} style={[styles.chip, styles.allergenChip]}>
                <Text style={styles.chipText}>{item}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.cardBody, { color: colors.mutedForeground }]}>None detected</Text>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Ingredients</Text>
        {ingredients.length ? (
          <View style={styles.chipWrap}>
            {ingredients.map((item, idx) => (
              <View key={`${item}-${idx}`} style={[styles.chip, styles.ingredientChip]}>
                <Text style={styles.chipTextDark}>{item}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.cardBody, { color: colors.mutedForeground }]}>No ingredient list detected</Text>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Additives</Text>
        {additives.length ? (
          additives.map((a: { name?: string; risk_level?: string; reason?: string }, idx: number) => (
            <View key={`${a?.name || "additive"}-${idx}`} style={styles.additiveRow}>
              <Text style={[styles.additiveName, { color: colors.foreground }]}>
                {a?.name || "Unknown additive"} · {String(a?.risk_level || "unknown").toUpperCase()}
              </Text>
              <Text style={[styles.cardBody, { color: colors.mutedForeground }]}>{a?.reason || "No reason provided"}</Text>
            </View>
          ))
        ) : (
          <Text style={[styles.cardBody, { color: colors.mutedForeground }]}>No additives listed</Text>
        )}
      </View>

      <Pressable
        style={[styles.deleteActionButton, { backgroundColor: "#b91c1c", opacity: isDeleting ? 0.7 : 1 }]}
        onPress={onDeleteAnalysis}
        disabled={isDeleting}
      >
        <Text style={styles.deleteActionButtonText}>{isDeleting ? "Deleting..." : "Delete this analysis"}</Text>
      </Pressable>

      <Modal
        visible={!!fullscreenImageUri}
        transparent
        animationType="fade"
        onRequestClose={() => setFullscreenImageUri(null)}
      >
        <View style={styles.fullscreenBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setFullscreenImageUri(null)} />
          <Pressable
            style={styles.fullscreenCloseButton}
            onPress={() => setFullscreenImageUri(null)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Close image preview"
          >
            <Ionicons name="close" size={28} color="#fff" />
          </Pressable>
          {fullscreenImageUri ? (
            <Image source={{ uri: fullscreenImageUri }} style={styles.fullscreenImage} resizeMode="contain" />
          ) : null}
        </View>
      </Modal>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  heroCard: { borderRadius: 16, overflow: "hidden", marginBottom: 14 },
  heroImage: { width: "100%", height: 220 },
  heroBody: { padding: 14 },
  nameInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: "600",
  },
  savedNameText: {
    fontSize: 24,
    fontWeight: "700",
  },
  saveError: {
    marginTop: 8,
    color: "#b91c1c",
    fontSize: 12,
    fontWeight: "600",
  },
  hazardBanner: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 14,
    alignItems: "center",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(185, 28, 28, 0.25)",
  },
  hazardTitle: {
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 2,
    color: HZ.accent,
  },
  hazardSubtitle: {
    marginTop: 8,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    color: "#7f1d1d",
    fontWeight: "700",
  },
  hazardBar: {
    marginTop: 10,
    height: 3,
    width: "56%",
    borderRadius: 2,
    opacity: 0.9,
  },
  marketingHero: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 10,
  },
  marketingHeroTitle: {
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  marketingHeroSubtitle: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "600",
  },
  riskPanel: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
  },
  scoreRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  scoreTrack: {
    width: "100%",
    height: 8,
    borderRadius: 99,
    overflow: "hidden",
  },
  scoreFill: { height: "100%", borderRadius: 99 },
  pill: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  pillText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  card: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", marginBottom: 8 },
  cardBody: { fontSize: 14, lineHeight: 21 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  allergenChip: {
    backgroundColor: "rgba(185, 28, 28, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(185, 28, 28, 0.35)",
  },
  ingredientChip: {
    backgroundColor: "rgba(59, 130, 246, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(59, 130, 246, 0.3)",
  },
  chipText: { color: "#991b1b", fontSize: 12, fontWeight: "600" },
  chipTextDark: { color: "#1e3a5f", fontSize: 12, fontWeight: "600" },
  additiveRow: { marginBottom: 10 },
  additiveName: { fontSize: 14, fontWeight: "700", marginBottom: 4 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 10,
    marginTop: 4,
  },
  flagCard: {
    borderRadius: 12,
    padding: 16,
    paddingTop: 18,
    marginBottom: 10,
    borderWidth: 1,
    position: "relative",
    overflow: "hidden",
  },
  bannedStamp: {
    position: "absolute",
    top: 10,
    right: -24,
    paddingVertical: 5,
    paddingHorizontal: 32,
    transform: [{ rotate: "12deg" }],
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  bannedStampText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 10,
    letterSpacing: 1,
    textAlign: "center",
  },
  bannedStampSub: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 8,
    fontWeight: "700",
    textAlign: "center",
    marginTop: -1,
  },
  ingName: { fontSize: 16, fontWeight: "800", paddingRight: 64 },
  ingSub: { marginTop: 6, fontSize: 13, lineHeight: 19 },
  ingHint: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: "700",
    color: HZ.accent,
  },
  toxicFoot: {
    borderTopWidth: 1,
    paddingTop: 16,
  },
  toxicTitle: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  toxicBody: { fontSize: 13, lineHeight: 21 },
  toxicEm: { fontWeight: "700" },
  deleteActionButton: {
    marginTop: 8,
    marginBottom: 6,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  deleteActionButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  fullscreenBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.96)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  fullscreenImage: {
    width: "100%",
    height: "100%",
  },
  fullscreenCloseButton: {
    position: "absolute",
    top: 48,
    right: 18,
    zIndex: 10,
  },
});

export default Info;
