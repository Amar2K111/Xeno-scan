import { Dimensions, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";

const { width } = Dimensions.get('window');
const CARD_HEIGHT = width * 0.45; 

export const TendanceCard = ({ title, image_url, onPress }) => {
    const { colors } = useTheme();
    const imageUrl = image_url;

    return (
        <TouchableOpacity 
            style={[styles.contentCard, { backgroundColor: colors.card }]} 
            onPress={onPress}
            activeOpacity={0.9}
        >
            <ImageBackground 
                source={{ uri: imageUrl }} 
                style={styles.imageBackground}
                resizeMode="cover"
            >
                <View style={styles.textContent}>
                    <Text style={styles.cardTitle} numberOfLines={2}>
                        {title}
                    </Text>
                </View>
            </ImageBackground>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    contentCard: {
        flex: 1,
        height: CARD_HEIGHT * 0.6, 
        borderRadius: 8,
        marginBottom: 6,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 4,
        overflow: 'hidden', 
    },
    imageBackground: {
        width: '100%',
        height: '100%',
        justifyContent: 'flex-start', // Aligne le contenu vers le HAUT
    },
    textContent: {
        padding: 12,
        paddingTop: 14, // Un peu plus d'espace en haut
    },
    cardTitle: {
        fontSize: 14,
        color: "#FFFFFF",
        fontWeight: "700",
        lineHeight: 18,
        paddingRight: 10,
        backgroundColor: 'rgba(0,0,0,0.45)',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        // Ombre portée légère sur le texte pour renforcer la lisibilité
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    }
});