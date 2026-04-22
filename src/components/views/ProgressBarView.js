import { useEffect, useRef, useState } from 'react';
import { Animated, Image, View, StyleSheet } from 'react-native';
import { Circle, Path, Svg } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';

const ProgressBar = ({
  progress = 0.6,
  size = 200,
  plantImage,
  plantSize = 60,
  animationDuration = 15000
}) => {
  const { colors, isDark } = useTheme();
  const animatedProgress = useRef(new Animated.Value(0)).current;
  const [currentProgress, setCurrentProgress] = useState(0);

  useEffect(() => {
    const animation = Animated.timing(animatedProgress, {
      toValue: progress,
      duration: animationDuration,
      useNativeDriver: false,
    });

    animation.start();

    const listener = animatedProgress.addListener(({ value }) => {
      setCurrentProgress(value);
    });

    return () => {
      animatedProgress.removeListener(listener);
      animation.stop();
    };
  }, [progress, animationDuration]);

  const radius = size / 2 - 20;
  const centerX = size / 2;
  const centerY = size / 2;

  const createArcPath = (prog, rad, cX, cY) => {
    const startAngle = -Math.PI / 2;
    const endAngle = (prog * 2 * Math.PI) + startAngle;

    const startX = cX + rad * Math.cos(startAngle);
    const startY = cY + rad * Math.sin(startAngle);
    const endX = cX + rad * Math.cos(endAngle);
    const endY = cY + rad * Math.sin(endAngle);

    const largeArc = prog > 0.5 ? 1 : 0;

    if (prog === 0) return `M ${startX} ${startY}`;

    return `M ${startX} ${startY} A ${rad} ${rad} 0 ${largeArc} 1 ${endX} ${endY}`;
  };

  const currentAngle = (currentProgress * 2 * Math.PI) - (Math.PI / 2);

  return (
    <View style={styles.outerContainer}>
      <View 
        style={[
          styles.innerContainer, 
          { width: size, height: size, backgroundColor: colors.background }
        ]}
      >
        {plantImage && (
          <Image 
            source={plantImage}
            style={[
              styles.plantIcon,
              { 
                width: plantSize, 
                height: plantSize,
                top: (size - plantSize) / 2,
                left: (size - plantSize) / 2,
                tintColor: isDark ? "#FFFFFF" : "#000000"
              }
            ]}
            resizeMode="contain"
          />
        )}
        
        <Svg width={size} height={size} style={styles.svgOverlay}>
          {/* Background Circle */}
          <Circle
            cx={centerX}
            cy={centerY}
            r={radius}
            stroke={isDark ? "#374151" : "#E5E7EB"} // gray-700 en dark, gray-200 en light
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
          />
          
          {/* Progress Path */}
          <Path
            d={createArcPath(currentProgress, radius, centerX, centerY)}
            stroke={colors.primary}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
          />
          
          {/* Dot at the end of progress */}
          {currentProgress > 0 && (
            <Circle
              cx={centerX + radius * Math.cos(currentAngle)}
              cy={centerY + radius * Math.sin(currentAngle)}
              r="6"
              fill={isDark ? colors.foreground : colors.primary}
            />
          )}
        </Svg>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    itemsCenter: 'center',
    justifyContent: 'center',
  },
  innerContainer: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  plantIcon: {
    position: 'absolute',
    zIndex: 1,
  },
  svgOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});

export default ProgressBar;