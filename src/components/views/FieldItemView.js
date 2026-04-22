import { Text, View, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { icons } from "../../contants/fieldsIcons";
import { formatFieldName } from "../../utils/functions";
import { useTheme } from "../../context/ThemeContext";

export const FieldItemView = ({ fieldKey, value, rarity }) => {
  const { colors, isDark } = useTheme();
  
  const icon = icons[fieldKey] || icons.default;
  const label = formatFieldName(fieldKey);

  // Logique de couleur pour l'icône : Rarity d'abord, sinon foreground selon le mode
  const iconColor = rarity 
    ? rarity 
    : (isDark ? colors.foreground : colors.darkForeground);

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <View style={styles.contentRow}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons 
            name={icon} 
            size={20} 
            color={iconColor} 
          />
        </View>
        
        <View style={styles.textContainer}>
          <Text 
            style={[
              styles.label, 
              { color: rarity ? rarity : colors.foreground }
            ]}
          >
            {label}
          </Text>
          <Text style={[styles.value, { color: colors.foreground }]}>
            {typeof value === 'string' ? value : JSON.stringify(value)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12, // rounded-xl
    padding: 16, // p-4
    marginBottom: 12, // mb-3
  },
  contentRow: {
    flexDirection: 'row', // Ajouté car NativeWind "items-start gap-3" sur une View parente suggère un alignement horizontal pour icône/texte
    alignItems: 'flex-start',
    gap: 12, // gap-3
  },
  iconContainer: {
    marginTop: 4, // mt-1
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: 14, // text-sm
    fontWeight: '600', // font-semibold
    marginBottom: 4, // mb-1
  },
  value: {
    fontSize: 14,
    lineHeight: 20, // leading-5
  },
});