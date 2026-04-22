import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { rarityColors } from "../../contants/rarity";

export const NavigationBarInfo = ({ dataEntries, activeShortcut, scrollToSection, rarity = "common" }) => {
    const { colors } = useTheme();
    const accentColor = rarityColors[rarity] || rarityColors.common;
    return (
        <View style={[styles.shortcutBar, { backgroundColor: colors.card }]} collapsable={false}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.shortcutScroll}
                keyboardShouldPersistTaps="handled"
                nestedScrollEnabled
            >
                {dataEntries?.map(e => {
                    const isActive = activeShortcut === e;
                    return (
                    <Pressable 
                        key={`nav-${e}`} 
                        onPress={() => scrollToSection(e)}
                        style={styles.shortcutItem}
                    >
                        <Text style={[
                            styles.shortcutText, 
                            { color: isActive ? colors.foreground : colors.mutedForeground }
                            ]}>
                            {e}
                        </Text>
                        {isActive && <View style={[styles.activeIndicator, { backgroundColor: accentColor }]} />}
                    </Pressable>
                    );
                })}
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
  shortcutBar: {
    height: 54,
    justifyContent: 'center',
    zIndex: 1,
    elevation: 0,
  },
  shortcutScroll: { 
    paddingHorizontal: 12 
  },
  shortcutItem: { 
    paddingHorizontal: 16, 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '100%',
    position: 'relative'
  },
  shortcutText: { 
    fontSize: 13, 
    fontWeight: '800',
    letterSpacing: 0.5
  },
  activeIndicator: { 
    position: 'absolute', 
    bottom: 0, 
    width: '30%', 
    height: 3, 
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3
  },
})