import { Ionicons } from "@expo/vector-icons";
import { Text, Pressable, View, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext"; // Ajuste le chemin

const CardSetting = ({
  title,
  description,
  icon,
  onPress,
  darkMode = false,
  isBorderBottom,
  disabled = false,
}) => {
  const { colors } = useTheme();

  return (
    <Pressable
      disabled={disabled}
      style={[
        styles.container,
        isBorderBottom && { borderBottomWidth: 1, borderBottomColor: colors.border },
        disabled && { opacity: 0.55 },
      ]}
      onPress={onPress}
    >
      <View style={styles.leftSection}>
        <Ionicons 
          name={icon} 
          size={22} 
          color={darkMode ? '#A0A0A0' : colors.mutedForeground} 
        />
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {title}
          </Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            {description}
          </Text>
        </View>
      </View>
      
      <Ionicons 
        name="chevron-forward" 
        size={20} 
        color={darkMode ? '#A0A0A0' : '#9CA3AF'} 
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'between',
    alignItems: 'center',
    paddingHorizontal: 20, // px-5
    paddingVertical: 16,   // py-4
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12, // gap-3
    flex: 1,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16, // text-base
    fontWeight: '500', // font-medium
  },
  description: {
    fontSize: 14, // text-sm
  },
});

export default CardSetting;