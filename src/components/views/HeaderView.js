import { Image, Text, View, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext"; // Ajuste le chemin selon ta structure

const HeaderView = ({ title, description, image = false, isCenter }) => {
  const { colors, isDark } = useTheme();

  return (
    <View>
      <View style={[styles.headerRow, isCenter && styles.justifyCenter]}>
        {image && (
          <Image 
            source={require("../../../assets/iconApp.png")} 
            tintColor={isDark ? "white" : "black"} 
            style={styles.image}
          />
        )}
        <Text style={[styles.title, { color: colors.foreground }]}>
          {title}
        </Text>
      </View>
      
      {description && (
        <Text style={[
          styles.description, 
          isCenter && styles.textCenter, 
          { color: colors.mutedForeground }
        ]}>
          {description}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    gap: 8, // gap-2 (2 * 4px)
    alignItems: "center",
  },
  justifyCenter: {
    justifyContent: 'flex-start',
  },
  image: {
    width: 40, // w-10
    height: 40, // h-10
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
  },
  textCenter: {
    textAlign: 'center',
  },
});

export default HeaderView;