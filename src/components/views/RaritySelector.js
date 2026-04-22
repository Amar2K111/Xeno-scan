import { ScrollView, Pressable, Text, View, StyleSheet } from "react-native";
import { rarityColors, getRarityTagTextColor } from "../../contants/rarity";
import { useTheme } from "../../context/ThemeContext";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";
import { scannerAsTheme, scannerColors } from "../../../utils/scannerTheme";

const RARITY_KEYS = { common: "rarity_common", uncommon: "rarity_uncommon", rare: "rarity_rare", epic: "rarity_epic", legendary: "rarity_legendary" };

const RaritySelector = ({ selectedRarity, onSelect, variant = "default" }) => {
  const { colors: themeColors, isDark } = useTheme();
  const colors = variant === "scanner" ? scannerAsTheme : themeColors;
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const rarityKeys = Object.keys(rarityColors);
  const orderedRarities = selectedRarity
    ? [selectedRarity, ...rarityKeys.filter((rarity) => rarity !== selectedRarity)]
    : rarityKeys;

  const handleRarityChange = (rarity) => {
    if (onSelect) onSelect(rarity);
  };

  return (
    <View style={styles.outerContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollContainer}
      >
        <View style={styles.buttonGap}>
          
          {/* Bouton "All" */}
          <Pressable
            onPress={() => handleRarityChange(null)}
            style={[
              styles.badge,
              {
                backgroundColor:
                  selectedRarity === null
                    ? variant === "scanner"
                      ? scannerColors.danger
                      : isDark
                        ? colors.primary
                        : "#888"
                    : colors.card,
              },
            ]}
          >
            <Text
              style={[
                styles.text,
                { color: selectedRarity === null ? "#fff" : colors.foreground },
              ]}
            >
              {i18n.t("rarity_all")}
            </Text>
          </Pressable>

          {/* Liste des Raretés */}
          {orderedRarities.map((rarity) => {
            const isSelected = selectedRarity === rarity;
            const rarityColor = rarityColors[rarity];
            const badgeTextColor = isSelected ? getRarityTagTextColor(rarityColor) : colors.foreground;

            return (
              <Pressable
                key={rarity}
                onPress={() => handleRarityChange(rarity)}
                style={[
                  styles.badge,
                  { 
                    backgroundColor: isSelected ? rarityColor : colors.card,
                    ...(isSelected && { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 }),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.text,
                    { color: badgeTextColor },
                  ]}
                >
                  {i18n.t(RARITY_KEYS[rarity] || "rarity_common")}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    // Équivalent au View englobant
  },
  scrollContainer: {
    height: 60,
  },
  scrollContent: {
    paddingHorizontal: 10,
    alignItems: "center",
  },
  buttonGap: {
    flexDirection: "row",
    gap: 10,
  },
  badge: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 25,
    // La couleur de fond est gérée dynamiquement
  },
  text: {
    fontWeight: "500",
    // La couleur du texte est gérée dynamiquement
  },
});

export default RaritySelector;