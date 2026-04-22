import React from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { FavoriteButton } from "../buttons/FavoriteButton";
import { useRouter } from "expo-router";

const AMBER_COLOR = "#f59e0b";

export const FooterActionsInfo = ({
  onToggleFavorite,
  isFavorite,
  onMainAction,
}) => {
  const { colors } = useTheme();
  const router = useRouter();

  const handleMainAction = () => {
    if (onMainAction) onMainAction();
    else router.push("/(tabs)/collection");
  };

  return (
    <View
      style={[
        styles.actionFooter,
        { backgroundColor: colors.card, borderTopColor: colors.border },
      ]}
    >
      <View style={styles.footerLeftIcons}>
        <Pressable
          style={styles.iconCircle}
          onPress={() => router.push("/image")}
        >
          <MaterialCommunityIcons
            name="camera-outline"
            size={30}
            color={colors.foreground}
          />
        </Pressable>
        <FavoriteButton isFavorite={isFavorite} onPress={onToggleFavorite} />
      </View>
      <Pressable
        style={[styles.mainActionBtn, { backgroundColor: AMBER_COLOR }]}
        onPress={handleMainAction}
        android_ripple={{ color: "rgba(255, 255, 255, 0.2)" }}
      >
        <Text style={styles.mainActionText}>AJOUTER À LA COLLECTION</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  actionFooter: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: Platform.OS === "ios" ? 35 : 20,
    borderTopWidth: 1,
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 10,
  },
  footerLeftIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  mainActionBtn: {
    flex: 1,
    height: 54,
    borderRadius: 27,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 16,
  },
  mainActionText: {
    color: "white",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
});

export default FooterActionsInfo;
