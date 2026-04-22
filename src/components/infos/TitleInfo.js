import { MaterialCommunityIcons } from "@expo/vector-icons"
import { StyleSheet, Text } from "react-native"
import { View } from "react-native"
import { useTheme } from "../../context/ThemeContext"
import { useTranslation } from "../../context/TranslationContext"
import { useI18n } from "../../hook/usei18n"
import { rarityColors, getRarityTagTextColor } from "../../contants/rarity"

export const TitleInfo = ({title, brand, year_of_manufacture, rarity = "common", estimated_price }) => {
    const { colors } = useTheme();
    const { targetLanguage } = useTranslation();
    const i18n = useI18n(targetLanguage);
    const rarityLabel = i18n.t(`rarity_${rarity || "common"}`);
    const rarityColor = rarityColors[rarity] || rarityColors.common;
    const rarityTagTextColor = getRarityTagTextColor(rarityColor);
    const cleanedPrice = `${estimated_price || ""}`
      .replace(/\(([^)]*occasion[^)]*)\)/gi, "")
      .replace(/marche de l'?occasion/gi, "")
      .replace(/marché de l'?occasion/gi, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    const priceLabel = cleanedPrice || i18n.t("titleinfo_price_na");
    return (
        <View style={[styles.titleBlock, { backgroundColor: colors.card, borderBottomColor:"#000000" + 30, borderBottomWidth: 1 }]}>
          <Text style={[styles.mainTitle, { color: colors.foreground }]}>
            {title}
          </Text>
          {brand && (
            <Text style={[styles.subTitle, { color: colors.foreground }]}>
              {brand} • <Text style={{ color: colors.mutedForeground }}>{year_of_manufacture}</Text>
            </Text>
          )}

          <View style={styles.tagContainer}>
            <View style={[styles.tag, styles.rarityTag, { backgroundColor: rarityColor, borderColor: rarityColor }]}>
              <MaterialCommunityIcons name="diamond-stone" size={14} color={rarityTagTextColor} />
              <Text style={[styles.tagText, { color: rarityTagTextColor }]}>{rarityLabel}</Text>
            </View>
            <View style={[styles.tag, styles.priceTag]}>
              <MaterialCommunityIcons name="cash-multiple" size={14} color="#FFFFFF" />
              <Text style={[styles.tagText, { color: "#FFFFFF" }]}>{priceLabel}</Text>
            </View>
          </View>
        </View>
    )
}

const styles = StyleSheet.create({
  titleBlock: {
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -25,
    zIndex: 1,
  },
  mainTitle: { 
    fontSize: 28, 
    fontWeight: '900', 
    letterSpacing: -0.5,
  },
  subTitle: { 
    fontSize: 15, 
    fontWeight: '700', 
    marginTop: 4,
    letterSpacing: 0.2
  },
  tagContainer: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 8, 
    marginTop: 16 
  },
  tag: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 6, 
    paddingHorizontal: 10, 
    paddingVertical: 7, 
    borderRadius: 8, 
    borderWidth: 1 
  },
  rarityTag: {
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
    elevation: 2,
  },
  priceTag: {
    backgroundColor: "#1B5E20",
    borderColor: "#0D3D12",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tagText: { 
    fontSize: 11, 
    fontWeight: '800', 
    letterSpacing: 0.3 
  }
})