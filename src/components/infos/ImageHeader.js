import { useState } from "react";
import { Dimensions, Image, Modal, Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "../../context/ThemeContext"
import { MaterialCommunityIcons } from "@expo/vector-icons";

const { width } = Dimensions.get('window');

export const ImageHeader = ({imageUri}) => {
    const {colors} = useTheme();
    const [isFullscreenVisible, setIsFullscreenVisible] = useState(false);

    return (
        <>
          <View style={styles.imageContainer}>
            {imageUri ? (
              <Pressable onPress={() => setIsFullscreenVisible(true)} style={styles.fullImage}>
                <Image source={{ uri: imageUri }} style={styles.fullImage} resizeMode="cover" />
              </Pressable>
            ) : (
              <View style={[styles.imagePlaceholder, { backgroundColor: colors.card }]}>
                <MaterialCommunityIcons name="image-off-outline" size={60} color={colors.mutedForeground} />
              </View>
            )}
          </View>

          <Modal
            visible={isFullscreenVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setIsFullscreenVisible(false)}
          >
            <View style={styles.modalBackdrop}>
              <Pressable style={styles.backdropPressable} onPress={() => setIsFullscreenVisible(false)} />
              <Image source={{ uri: imageUri }} style={styles.modalImage} resizeMode="contain" />
            </View>
          </Modal>
        </>
    )
}

const styles = StyleSheet.create({
  imageContainer: { 
    width: width, 
    height: 320 
  },
  fullImage: { 
    width: '100%', 
    height: '100%' 
  },
  imagePlaceholder: { 
    width: '100%', 
    height: '100%', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  backdropPressable: {
    ...StyleSheet.absoluteFillObject,
  },
  modalImage: {
    width: "100%",
    height: "100%",
  },
})