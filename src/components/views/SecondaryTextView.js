import { Text, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext"; // Ajuste le chemin si nécessaire

const SecondaryTextView = ({ title, isUppercase, isTextCenter, color }) => {
  const { colors } = useTheme();

  return (
    <Text
      style={[
        styles.text,
        { color: color || colors.mutedForeground },
        isUppercase && styles.uppercase,
        isTextCenter && styles.textCenter,
      ]}
    >
      {title}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontSize: 16, // text-base
  },
  uppercase: {
    textTransform: 'uppercase', // uppercase
  },
  textCenter: {
    textAlign: 'center', // text-center
  },
});

export default SecondaryTextView;