import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter, useNavigation, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  Text,
  Pressable,
  View,
  StyleSheet,
} from "react-native";
import CardComponent from "../components/cards/CardComponent";
import FooterPaginationView from "../components/views/FooterPaginationView";
import { useTranslation } from "../context/TranslationContext";
import { useAnalysesSource } from "@/src/hook/useAnalysesSource";
import { useI18n } from "../hook/usei18n";
import { getRarityByBrand } from "../utils/functions";
import { scannerAsTheme as colors, scannerColors } from "../utils/scannerTheme";

const History = () => {
  const { name } = useLocalSearchParams();
  const router = useRouter();
  const navigation = useNavigation();

  const { getAllFavoritesWithLimitOffset, getCountFavorites } = useAnalysesSource();
  const [analyses, setAnalyses] = useState([]);
  const [offset, setOffset] = useState(0);
  const [totalAnalyses, setTotalAnalyses] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);

  const LIMIT = 20;

  useEffect(() => {
    if (name) {
      navigation.setOptions({
        title: name,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.foreground,
      });
    }
  }, [name, navigation]);

  const fetchAnalyses = async (reset = false) => {
    try {
      if (!reset) setIsLoadingMore(true);
      setError(null);

      let currentOffset = reset ? 0 : offset;

      if (reset) {
        currentOffset = 0;
        setAnalyses([]);
      }

      await new Promise((resolve) => setTimeout(resolve, 250));
      let result = await getAllFavoritesWithLimitOffset(LIMIT, currentOffset);

      if (!result) {
        setAnalyses([]);
        return;
      }

      const parsedResults = Array.isArray(result) ? result : JSON.parse(result || "[]");

      setAnalyses((prev) => [...(reset ? [] : prev), ...parsedResults]);
      setOffset(currentOffset + LIMIT);
    } catch (err) {
      console.error(err);
      setError(i18n.t("favoris_error_fetch"));
    } finally {
      if (!reset) setIsLoadingMore(false);
      if (reset) setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const init = async () => {
        setLoading(true);
        try {
          const total = await getCountFavorites();
          setTotalAnalyses(total);
          await fetchAnalyses(true);
        } catch (err) {
          console.error("Init focus error:", err);
        } finally {
          setLoading(false);
        }
      };

      init();
      return () => {};
    }, [])
  );

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.foreground }]}>{i18n.t("favoris_loading")}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background, padding: 16 }]}>
        <MaterialCommunityIcons name="alert-circle-outline" size={48} color={scannerColors.danger} />
        <Text style={[styles.errorText, { color: colors.foreground }]}>{error}</Text>
        <Pressable onPress={() => fetchAnalyses(true)} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>{i18n.t("favoris_tryagain")}</Text>
        </Pressable>
      </View>
    );
  }

  if (analyses.length === 0) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background, padding: 32 }]}>
        <MaterialCommunityIcons name="history" size={64} color={colors.primary} />
        <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{i18n.t("favoris_empty_title")}</Text>
        <Text style={[styles.emptyDescription, { color: colors.mutedForeground }]}>
          {i18n.t("favoris_empty_description")}
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      <FlatList
        data={analyses}
        keyExtractor={(item, index) => item?.guid?.toString() || index.toString()}
        renderItem={({ item, index }) => {
          const rarity = getRarityByBrand(item.brand) || "common";
          const rarityKey = `rarity_${rarity}`;
          return (
            <View style={styles.gridItem}>
              <CardComponent
                image={item?.uri}
                title={`${item?.brand} ${item?.model}` || `${i18n.t("car_analysis")} #${index}`}
                subtitle={i18n.t(rarityKey)}
                rarity={rarity}
                variant="grid"
                colorScheme="scanner"
                onPress={() => router.push(`/info/${item?.guid}`)}
              />
            </View>
          );
        }}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={[styles.listContent, { paddingBottom: 140 }]}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <FooterPaginationView
            variant="scanner"
            length={analyses.length}
            total={totalAnalyses}
            onPress={() => fetchAnalyses(false)}
            isLoading={isLoadingMore}
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
  },
  errorText: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 14,
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: scannerColors.danger,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 16,
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  columnWrapper: {
    gap: 12,
    marginBottom: 12,
  },
  gridItem: {
    flex: 1,
    minWidth: 0,
    marginHorizontal: 6,
  },
});

export default History;
