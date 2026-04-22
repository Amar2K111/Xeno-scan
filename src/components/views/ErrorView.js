import { View, Text, Button, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from "../../context/ThemeContext";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";

export const ErrorView = ({ message, onRetry }) => {
  const { colors } = useTheme();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <MaterialCommunityIcons 
        name="alert-circle-outline" 
        size={64} 
        color={colors.error || "#ef4444"} 
      />
      
      <Text style={[styles.message, { color: colors.foreground }]}>
        {message}
      </Text>

      <Button
        title={i18n.t("error_retry")}
        onPress={onRetry}
        color={colors.primary}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16, // p-4
  },
  message: {
    textAlign: 'center',
    marginTop: 16, // mt-4
    marginBottom: 24, // mb-6
    fontSize: 16,
  },
});