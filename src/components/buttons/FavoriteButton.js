import { Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from "../../context/ThemeContext";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";

export const FavoriteButton = ({ isFavorite, onPress }) => {
  const { colors } = useTheme();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);

  return (
    <Pressable 
      style={[
        styles.button, 
        { backgroundColor: colors.card }
      ]}
      onPress={onPress}
      accessibilityLabel={isFavorite ? i18n.t("favorite_remove") : i18n.t("favorite_add")}
      accessibilityRole="button"
    >
      <MaterialCommunityIcons 
        name={isFavorite ? "heart" : "heart-outline"} 
        size={32} 
        color="#ef4444" // Rouge standard (équivalent Tailwind red-500)
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 64, // w-16
    height: 64, // h-16
    zIndex: 20, // z-20
    borderRadius: 32, // rounded-full
    alignItems: 'center',
    justifyContent: 'center',
  },
});