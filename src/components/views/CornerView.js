import { View } from "react-native";

export const CornerView = ({ position }) => {
  const baseStyle = {
    width: 30,
    height: 30,
    borderColor: "white",
    position: "absolute",
  };
  const styles = {
    TopLeft: {
      ...baseStyle,
      top: 0,
      left: 0,
      borderTopWidth: 4,
      borderLeftWidth: 4,
    },
    TopRight: {
      ...baseStyle,
      top: 0,
      right: 0,
      borderTopWidth: 4,
      borderRightWidth: 4,
    },
    BottomLeft: {
      ...baseStyle,
      bottom: 0,
      left: 0,
      borderBottomWidth: 4,
      borderLeftWidth: 4,
    },
    BottomRight: {
      ...baseStyle,
      bottom: 0,
      right: 0,
      borderBottomWidth: 4,
      borderRightWidth: 4,
    },
  };
  return <View style={styles[position]} />;
};