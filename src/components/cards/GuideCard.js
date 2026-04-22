import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";

const { width } = Dimensions.get('window');

const CARD_SIZE = width * 0.35;

export const GuideCard = ({ title, image_url, onPress }) => {
    const { colors } = useTheme();
    const imageUrl = image_url;

    return (
    <TouchableOpacity 
        style={[styles.contentCard, { backgroundColor: colors.card }]} 
        onPress={onPress}
        activeOpacity={0.9}
    >
        {/* Partie Image (Haut) */}
        <View style={styles.imageContainer}>
        <Image 
            source={{ uri: imageUrl }} 
            style={styles.cardImage} 
            resizeMode="cover"
        />
        </View>

        {/* Partie Texte (Bas) */}
        <View style={styles.textContent}>
        <Text numberOfLines={1}>
            {title}
        </Text>
        </View>
    </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    contentCard: {
    width: CARD_SIZE,
    borderRadius: 10, // Un peu plus arrondi pour la douceur
    marginRight: 16,
    marginBottom: 2,
    
    // --- SOFT SHADOW SYSTEM ---
    // iOS
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 6, // Pousse l'ombre vers le bas pour donner de la profondeur
    },
    shadowOpacity: 0.05, // Très faible opacité (le secret du "propre")
    shadowRadius: 12,    // Grande diffusion
    
    // Android
    elevation: 2,       // Nécessaire pour Android, bien que moins précis
    
    overflow: 'hidden', // L'ombre disparaît sur iOS si 'hidden'
  },
  imageContainer: {
    width: '100%',
    height: CARD_SIZE * 0.85, // L'image prend environ 65% de la hauteur de la carte
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  textContent: {
    padding: 10,
    justifyContent: 'center',
    flex: 1, // Prend le reste de la place
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 18,
  }
})