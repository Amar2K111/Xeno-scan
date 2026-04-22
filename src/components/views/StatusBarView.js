import { StatusBar, useColorScheme } from 'react-native';
import colors from '../../utils/colors';

export const StatusBarView = ({ backgroundColor, barStyle }) => {
  const theme = useColorScheme();

  return (
    <StatusBar
      barStyle={barStyle ? barStyle : (theme === "dark" ? "light-content" : "dark-content")}
      backgroundColor={backgroundColor ? backgroundColor : (theme === "dark" ? colors.darkBackground : colors.background)}
    />
  );
};
