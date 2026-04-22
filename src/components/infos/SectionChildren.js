import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { rarityColors } from "../../contants/rarity";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";

export const SectionChildren = ({ title, icon, info, list = [], rarity = "common" }) => {
    const { colors } = useTheme();
    const { targetLanguage } = useTranslation();
    const i18n = useI18n(targetLanguage);
    const [isExpanded, setIsExpanded] = useState(false);
    const accentColor = rarityColors[rarity] || rarityColors.common;
    return (
        <View style={styles.contentContainer}>
            <View style={styles.containterHeader}>
                <MaterialCommunityIcons name={icon} size={32} color={colors.foreground} />
                <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
            </View>
            {info && (
                <View style={styles.descriptionWrapper}>
                    <View style={styles.textWithFade}>
                        <Text
                            style={[styles.description, { color: colors.mutedForeground }]}
                            numberOfLines={isExpanded ? undefined : 3}
                        >
                            {info}
                        </Text>
                        {!isExpanded && (
                            <LinearGradient
                                colors={["transparent", colors.background || "rgba(255,255,255,1)"]}
                                style={styles.fadeOverlay}
                                pointerEvents="none"
                            />
                        )}
                    </View>
                    <Pressable onPress={() => setIsExpanded(!isExpanded)} style={styles.moreButton}>
                        <Text style={[styles.moreText, { color: "#722F37" }]}>
                            {isExpanded ? i18n.t("section_show_less") : i18n.t("section_show_more")}
                        </Text>
                    </Pressable>
                </View>
            )}
            <View style={styles.listContainer}>
                {list.map((item, index) => {
                    const isEven = index % 2 === 0;
                    const backgroundColor = isEven ? colors.background : colors.card;

                    return (
                        <View
                            key={index}
                            style={[styles.itemCard, { backgroundColor }]}
                        >
                            <Text style={[styles.keyText, { color: colors.foreground }]} numberOfLines={1}>
                                {item.key}
                            </Text>
                            <Text style={[styles.valueText, { color: colors.mutedForeground }]}>
                                {item.value}
                            </Text>
                        </View>
                    );
                })}
            </View>

        </View>
    )
}

const styles = StyleSheet.create({
    contentContainer: {
        paddingVertical: 20,
        paddingHorizontal: 20,
        backgroundColor: "white",
        gap:10
    },
    containterHeader:{
        flexDirection: "row",
        paddingHorizontal: 5,
        alignItems:"center",
        gap: 10
    },
    title: {
        fontSize: 22,
        fontWeight: "500"
    },
    descriptionWrapper: {
        gap: 5,
    },
    textWithFade: {
        position: "relative",
        overflow: "hidden",
    },
    fadeOverlay: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 48,
    },
    description: {
        fontSize: 18,
        fontWeight: "400",
        lineHeight: 24,
        marginRight: 10,
    },
    moreButton: {
        alignSelf: "center",
        paddingVertical: 4,
    },
    moreText: {
        fontSize: 14,
        fontWeight: "700",
    },
    listContainer: {
        gap: 10,
    },
    itemCard: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        paddingVertical: 16,
        paddingHorizontal: 14,
        borderRadius: 8,
        minHeight: 52,
    },
    keyText: {
        fontSize: 15,
        fontWeight: "700",
        marginRight: 12,
        minWidth: 100,
    },
    valueText: {
        fontSize: 15,
        fontWeight: "400",
        flex: 1,
        textAlign: "right",
    },
})