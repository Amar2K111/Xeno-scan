import { ActivityIndicator, Text, View, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";

export const CenteredMessageView = ({ text }) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      {text ? (
        <Text style={[styles.text, { color: colors.foreground }]}>{text}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: 14,
    fontSize: 15,
    textAlign: "center",
    paddingHorizontal: 24,
  },
});