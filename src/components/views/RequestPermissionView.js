import { Pressable, Text, View, StyleSheet } from "react-native";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";
import { useTheme } from "../../context/ThemeContext";

export const RequestPermissionView = ({ requestPermission }) => {
    const { colors } = useTheme();
    const { targetLanguage } = useTranslation();
    const i18n = useI18n(targetLanguage);

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <Text style={[styles.title, { color: colors.foreground }]}>
                {i18n.t("image_permission_notgranded_title")}
            </Text>
            
            <Text style={[styles.description, { color: colors.mutedForeground }]}>
                {i18n.t("image_permission_notgranded_description")}
            </Text>
            
            <Pressable
                onPress={requestPermission}
                style={({ pressed }) => [
                    styles.button,
                    { 
                      backgroundColor: colors.primary,
                      opacity: pressed ? 0.8 : 1 
                    }
                ]}
            >
                <Text style={styles.buttonText}>
                    {i18n.t("image_permission_notgranded_buttton")}
                </Text>
            </Pressable>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16, // px-4
    },
    title: {
        fontSize: 18, // text-lg
        textAlign: 'center',
        marginBottom: 16, // mb-4
    },
    description: {
        textAlign: 'center',
        marginBottom: 24, // mb-6
        fontSize: 14,
    },
    button: {
        paddingVertical: 12, // py-3
        paddingHorizontal: 24, // px-6
        borderRadius: 999, // rounded-full
    },
    buttonText: {
        color: '#FFFFFF', // On garde blanc pour le contraste sur le bouton primaire
        textAlign: 'center',
        fontWeight: '600', // font-semibold
    },
});