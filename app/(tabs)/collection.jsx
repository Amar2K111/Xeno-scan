import { ActivityIndicator, FlatList, Pressable, View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useState, useRef, useEffect, useMemo } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { SearchBarView } from "../../components/views/SearchBarView";
import FooterPaginationView from "../../components/views/FooterPaginationView";
import { useAnalysesSource } from "@/src/hook/useAnalysesSource";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/src/context/AuthContext";
import { scannerAsTheme as colors } from "../../utils/scannerTheme";

const LIMIT = 20;
const DEBOUNCE_DELAY = 500;
const RISK_ORDER = ["all", "low", "medium", "high", "critical"];
const SELECTED_FILTER_RED = "#b91c1c";
const RISK_INFLATION_MULTIPLIER = 1.2;
const RISK_INFLATION_BONUS = 1;

const parseRowJson = (row) => {
  try {
    if (!row?.json) return {};
    return typeof row.json === "string" ? JSON.parse(row.json) : row.json;
  } catch {
    return {};
  }
};

const parseRiskScore = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const text = String(value ?? "").trim();
  if (!text) return NaN;
  const direct = Number(text);
  if (Number.isFinite(direct)) return direct;
  const match = text.match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : NaN;
};

const getRiskCategory = (row) => {
  const parsed = parseRowJson(row);
  const score = parseRiskScore(parsed?.overall_risk_score);
  const inflatedScore = Number.isFinite(score)
    ? Math.min(10, Math.max(1, Math.round(score * RISK_INFLATION_MULTIPLIER + RISK_INFLATION_BONUS)))
    : NaN;
  const verdict = String(parsed?.quick_verdict || "").toLowerCase();
  const additiveLevels = Array.isArray(parsed?.additives)
    ? parsed.additives.map((a) => String(a?.risk_level || "").toLowerCase())
    : [];

  if (Number.isFinite(inflatedScore)) {
    if (inflatedScore >= 8) return "critical";
    if (inflatedScore >= 6) return "high";
    if (inflatedScore >= 4) return "medium";
    return "low";
  }
  if (verdict === "avoid") return "critical";
  if (verdict === "caution") return "high";
  if (verdict === "safe") return "low";
  if (additiveLevels.includes("high")) return "high";
  if (additiveLevels.includes("medium")) return "medium";
  if (additiveLevels.includes("low")) return "low";
  return "medium";
};

const getDisplayTitle = (row) => {
  const customName = String(row?.name || "").trim();
  return customName || "Untitled scan";
};

const formatScanDate = (row) => {
  const raw = row?.created_at || row?.date;
  if (!raw) return "Unknown date";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "Unknown date";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

const riskColors = {
  low: "#15803d",
  medium: "#d97706",
  high: "#ea580c",
  critical: "#b91c1c",
};

function SwipeImageCard({ item, onPress }) {
  const title = getDisplayTitle(item);
  const scanDate = formatScanDate(item);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Pressable style={styles.cardBody} onPress={onPress}>
        <View style={styles.titleRow}>
          <View style={styles.titleLeft}>
            <View style={[styles.titleIconWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <MaterialCommunityIcons name="food-outline" size={14} color={colors.primary} />
            </View>
            <Text style={[styles.cardTitle, { color: colors.foreground }]} numberOfLines={2}>
              {title}
            </Text>
          </View>
        </View>
        <View style={styles.cardMetaRow}>
          <View style={[styles.metaChip, { borderColor: colors.border, backgroundColor: colors.background }]}>
            <MaterialCommunityIcons name="calendar-blank-outline" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaChipText, { color: colors.mutedForeground }]}>{scanDate}</Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

const Collection = () => {
  const router = useRouter();
  const [analyses, setAnalyses] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [offset, setOffset] = useState(0);
  const [totalAnalyses, setTotalAnalyses] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedRisk, setSelectedRisk] = useState("all");

  const insets = useSafeAreaInsets();
  const debounceTimerRef = useRef(null);
  const isInitialMount = useRef(true);
  const cancelledRef = useRef(false);
  const fetchIdRef = useRef(0);

  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const { user, loading: authLoading } = useAuth();
  const { 
    getAllAnalyseWithLimitOffset, 
    getCountAnalyse, 
    searchAnalyses, 
    getCountSearchAnalyses
  } = useAnalysesSource();

  const fetchAnalyses = useCallback(async (reset = false, query = "", _ignored = null, options = {}) => {
    const skipLoading = options.skipLoading === true;
    if (!user) {
      setAnalyses([]);
      setTotalAnalyses(0);
      setOffset(0);
      setLoading(false);
      setIsLoadingMore(false);
      setIsSearching(false);
      return;
    }
    const thisFetchId = ++fetchIdRef.current;
    cancelledRef.current = false;
    
    try {
      if (!reset) setIsLoadingMore(true);
      if (!skipLoading) setLoading(reset);
      if (query) setIsSearching(true);

      if (reset) {
        const total = query ? await getCountSearchAnalyses(query) : await getCountAnalyse();
        if (cancelledRef.current || thisFetchId !== fetchIdRef.current) return;
        setTotalAnalyses(total);
      }
      const currentOffset = reset ? 0 : offset;
      const result = query
        ? await searchAnalyses(query, LIMIT, currentOffset)
        : await getAllAnalyseWithLimitOffset(LIMIT, currentOffset);

      if (cancelledRef.current || thisFetchId !== fetchIdRef.current) return;

      const parsedResults = Array.isArray(result) ? result : [];

      setAnalyses(prev => (reset ? parsedResults : [...prev, ...parsedResults]));
      if (reset) {
        setOffset(LIMIT);
      } else {
        setOffset(currentOffset + LIMIT);
      }

    } catch (error) {
      if (!cancelledRef.current) console.error("Error fetching analyses:", error);
    } finally {
      if (thisFetchId === fetchIdRef.current) {
        if (!skipLoading) setLoading(false);
        setIsLoadingMore(false);
        setIsSearching(false);
      }
    }
  }, [user, offset, getCountSearchAnalyses, getCountAnalyse, searchAnalyses, getAllAnalyseWithLimitOffset]);

  useFocusEffect(
    useCallback(() => {
      cancelledRef.current = false;
      setSelectedRisk("all");
      if (user) {
        fetchAnalyses(true);
      } else if (!authLoading) {
        setAnalyses([]);
        setTotalAnalyses(0);
        setOffset(0);
        setLoading(false);
      }
      return () => {
        cancelledRef.current = true;
      };
      // Ne pas mettre fetchAnalyses en dépendance : on veut seulement recharger au focus.
      // Sinon offset/state changent → fetchAnalyses recréé → effet relancé → boucle.
    }, [user, authLoading])
  );

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (!user) return;

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    setIsSearching(true);

    debounceTimerRef.current = setTimeout(() => {
      setSelectedRarity(null);
      fetchAnalyses(true, searchQuery, null);
    }, DEBOUNCE_DELAY);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchQuery, user]); // Ta logique originale préservée

  const EmptyListComponent = useCallback(() => (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
        {searchQuery 
          ? `${i18n.t("collection_not_result")} "${searchQuery}"`
          : i18n.t("collection_not_scans")
        }
      </Text>
      {searchQuery && (
        <Text style={[styles.emptySubText, { color: colors.mutedForeground }]}>
          {i18n.t("collection_ajusting_query")}
        </Text>
      )}
    </View>
  ), [searchQuery, i18n]);

  const analysesWithRisk = useMemo(
    () =>
      analyses.map((a) => ({
        ...a,
        riskCategory: getRiskCategory(a),
      })),
    [analyses]
  );

  const filteredAnalyses = useMemo(() => {
    if (selectedRisk === "all") return analysesWithRisk;
    return analysesWithRisk.filter((a) => a.riskCategory === selectedRisk);
  }, [analysesWithRisk, selectedRisk]);

  const renderItem = useCallback(({ item }) => {
    return (
      <SwipeImageCard
        item={item}
        onPress={() => router.push(`/info/${item?.guid}`)}
      />
    );
  }, [router]);

  const keyExtractor = useCallback((item) => item.guid, []);

  const ListHeader = useMemo(() => null, []);


  const ListFooterComponent = useCallback(() => {
    if (analyses.length === 0) return null;
    
    return (
      <FooterPaginationView
        variant="scanner"
        length={filteredAnalyses.length}
        total={totalAnalyses}
        onPress={() => fetchAnalyses(false, searchQuery)}
        isLoading={isLoadingMore}
      />
    );
  }, [filteredAnalyses.length, totalAnalyses, isLoadingMore, fetchAnalyses, searchQuery]);

  if (authLoading) {
    return (
      <View style={[styles.container, styles.centeredOnly, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={[styles.container, styles.signInWrap, { backgroundColor: colors.background }]}>
        <MaterialCommunityIcons name="cloud-lock-outline" size={48} color={colors.mutedForeground} />
        <Text style={[styles.signInTitle, { color: colors.foreground }]}>{i18n.t("collection_title_header")}</Text>
        <Text style={[styles.signInBody, { color: colors.mutedForeground }]}>{i18n.t("collection_sign_in_required")}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.searchWrapper}>
        <SearchBarView
          variant="scanner"
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery("")}
          placeholder={i18n.t("collection_placeholder_searchbar")}
        />
        {isSearching && (
          <View style={styles.loaderWrapper}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        )}
      </View>
      {!searchQuery ? (
        <View style={styles.riskChipsWrap}>
          {RISK_ORDER.map((riskKey) => {
            const selected = selectedRisk === riskKey;
            const label =
              riskKey === "all"
                ? i18n.t("collection_risk_all")
                : i18n.t(`collection_risk_${riskKey}`);
            return (
              <Pressable
                key={riskKey}
                onPress={() => setSelectedRisk(riskKey)}
                style={[
                  styles.riskChip,
                  {
                    backgroundColor: selected ? SELECTED_FILTER_RED : colors.card,
                    borderColor: selected ? SELECTED_FILTER_RED : colors.border,
                  },
                ]}
              >
                <Text style={[styles.riskChipText, { color: selected ? "#fff" : colors.foreground }]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <View style={styles.content}>
        {loading ? (
          <View style={styles.centerLoader}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={filteredAnalyses}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            ListHeaderComponent={ListHeader}
            ListEmptyComponent={EmptyListComponent}
            ListFooterComponent={ListFooterComponent}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              filteredAnalyses.length === 0 && styles.flexGrow,
              { paddingBottom: Math.max(insets.bottom, 16) + 140, gap: 12 }
            ]}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews={false}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16
  },
  listContent: {
    paddingBottom: 40,
  },
  headerContainer: {
    gap: 12,
  },
  searchWrapper: {
    position: 'relative',
  },
  riskChipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  riskChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  riskChipText: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    position: "relative",
  },
  cardBody: {
    padding: 12,
    gap: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  titleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  titleIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  cardMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  metaChipText: {
    fontSize: 11,
    fontWeight: "600",
  },
  content: { flex: 1 },
  loaderWrapper: {
    position: 'absolute',
    right: 16,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  flexGrow: {
    flexGrow: 1,
  },
});

export default Collection;