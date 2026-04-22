import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";

export const CircleButton = ({ onPress, icon, disabled }) => {
  const { colors, isDark } = useTheme();

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        { 
          // Utilise une version sombre du fond même en mode clair pour l'aspect "contrôle"
          backgroundColor: disabled 
            ? (isDark ? '#4b5563' : '#9ca3af') // gray-600 ou gray-400
            : 'rgba(0, 0, 0, 0.8)', // Fond sombre semi-transparent
          borderColor: 'rgba(255, 255, 255, 0.2)',
        }
      ]}
    >
      <Ionicons name={icon} size={28} color="white" />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 64, // w-16
    height: 64, // h-16
    borderRadius: 32, // rounded-full
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1, // border
  },
});