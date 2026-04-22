import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../context/ThemeContext"

export const FooterImageInfo = ({imageSize}) => {
    const { colors } = useTheme();
    return (
        <View style={styles.footer}>
            <Text style={[styles.footerInfo, { color: colors.mutedForeground }]}>
            {imageSize || "0"} KB / ENCRYPTED DATA SCAN
            </Text>
        </View>
    )
}

const styles = StyleSheet.create({
  footer: { 
    paddingVertical: 50, 
    alignItems: 'center' 
  },
  footerInfo: { 
    fontSize: 10, 
    fontWeight: '700', 
    opacity: 0.4,
    letterSpacing: 1
  },
})