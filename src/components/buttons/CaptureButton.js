import { Pressable, View, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";

export const CaptureButton = ({ onPress, disabled }) => {
  const { colors } = useTheme();

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.outerCircle,
        { 
          backgroundColor: disabled ? '#9ca3af' : '#FFFFFF', // gray-400 : white
        }
      ]}
    >
      <View style={[styles.innerCircle, { borderColor: colors.border }]} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  outerCircle: {
    width: 80, // w-20
    height: 80, // h-20
    borderRadius: 40, // rounded-full
    justifyContent: 'center',
    alignItems: 'center',
    // shadow-lg
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  innerCircle: {
    width: 64, // w-16
    height: 64, // h-16
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    borderWidth: 4, // border-4
  },
});