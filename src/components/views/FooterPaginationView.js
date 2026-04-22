import { ActivityIndicator, Pressable, Text, View, StyleSheet } from 'react-native';
import { useTranslation } from '../../context/TranslationContext';
import { useI18n } from '../../hook/usei18n';
import { useTheme } from '../../context/ThemeContext';
import { scannerAsTheme, scannerColors } from '../../../utils/scannerTheme';

const FooterPaginationView = ({ length, total, onPress, isLoading, variant = 'default' }) => {
    const { colors: themeColors } = useTheme();
    const colors = variant === 'scanner' ? scannerAsTheme : themeColors;
    const { targetLanguage } = useTranslation();
    const i18n = useI18n(targetLanguage);

    if (length === 0 || length >= total) return null;

    return (
        <View style={styles.container}>
            {isLoading ? (
                <ActivityIndicator size="large" color={colors.primary} />
            ) : (
                <Pressable
                    onPress={onPress}
                    style={({ pressed }) => [
                        styles.button,
                        pressed && { opacity: 0.7 } // Feedback visuel pour le Pressable
                    ]}
                >
                    <Text style={[styles.text, { color: variant === 'scanner' ? scannerColors.danger : colors.primary }]}>
                        {i18n.t("footer_see_more")}
                    </Text>
                </Pressable>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingVertical: 16, // py-4
    },
    button: {
        padding: 16, // p-4
        borderRadius: 12, // rounded-xl
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        fontWeight: 'bold',
        fontSize: 18, // text-lg
    },
});

export default FooterPaginationView;