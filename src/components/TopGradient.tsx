import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/context/ThemeContext';

const TopGradient = ({ height = 200, gradientColors }: { height?: number; gradientColors?: string[] }) => {
  const {colors} = useTheme();
  const colorsToUse = gradientColors ?? ['#7A1F3DE0', '#5C1730A8', colors.background + '00'];

  return (
    <View style={[styles.container, { height }]} pointerEvents="none">
      <LinearGradient
        colors={colorsToUse}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0, // Pour passer au dessus du contenu si nécessaire
  },
});

export default TopGradient;
