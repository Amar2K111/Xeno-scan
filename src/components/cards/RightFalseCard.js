import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";

const { width } = Dimensions.get('window');
const CARD_SIZE = width * 0.32;

export const RightFalseCard = ({ title, image_url, onPress }) => {
    const { colors } = useTheme();
    const imageUrl = image_url;

    return (
        <TouchableOpacity 
            style={[styles.contentCard, { backgroundColor: colors.card }]} 
            onPress={onPress}
            activeOpacity={0.9}
        >
            <View style={styles.imageContainer}>
                <Image 
                    source={{ uri: imageUrl }} 
                    style={styles.cardImage} 
                    resizeMode="cover"
                />
            </View>

            <View style={styles.textContent}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]} numberOfLines={2}>
                    {title}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    contentCard: {
        width: CARD_SIZE,
        borderRadius: 12,
        marginRight: 16,
        marginBottom: 8,
        // Ombre propre
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
        overflow: 'hidden', 
    },
    imageContainer: {
        width: '100%',
        height: CARD_SIZE * 0.75, 
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
    textContent: {
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    cardTitle: {
        fontSize: 13,
        fontWeight: "700",
        lineHeight: 16,
    }
});