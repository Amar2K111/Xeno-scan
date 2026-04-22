import React, { useEffect } from 'react';
import { View, Dimensions, StyleSheet } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming 
} from 'react-native-reanimated';
import { useTheme } from "../../context/ThemeContext";

const { width } = Dimensions.get('window');

export const SkeletonLoader = () => {
  const { colors } = useTheme();
  const opacity = useSharedValue(0.3);
  
  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.6, { duration: 1000 }),
      -1,
      true
    );
  }, []);
  
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value
  }));
  
  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background }]}>

      {/* Image Skeleton */}
      <Animated.View 
        style={[
          animatedStyle, 
          styles.imageSkeleton, 
          { backgroundColor: colors.border, height: width * 0.8 }
        ]}
      />
      
      {/* Content Skeleton Card */}
      <Animated.View 
        style={[
          animatedStyle, 
          styles.contentCard, 
          { backgroundColor: colors.card }
        ]}
      >
        {/* Title placeholder */}
        <View style={[styles.titlePlaceholder, { backgroundColor: colors.border }]} />
        
        {[1, 2, 3].map(section => (
          <View key={section} style={styles.sectionContainer}>
            {/* Section Header placeholder */}
            <View style={[styles.sectionHeader, { backgroundColor: colors.border }]} />
            
            {/* List Container */}
            <View style={[styles.listContainer, { backgroundColor: colors.background }]}>
              {[1, 2, 3, 4].map(item => (
                <View 
                  key={item} 
                  style={[styles.listItem, { borderBottomColor: colors.border }]}
                >
                  <View style={[styles.circleBadge, { backgroundColor: colors.border }]} />
                  <View style={styles.textStack}>
                    <View style={[styles.textShort, { backgroundColor: colors.border }]} />
                    <View style={[styles.textLong, { backgroundColor: colors.border }]} />
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    padding: 16, // p-4
  },
  imageSkeleton: {
    width: '100%',
    borderRadius: 16, // rounded-2xl
    marginBottom: 16, // mb-4
  },
  contentCard: {
    padding: 24, // p-6
    borderRadius: 16, // rounded-2xl
  },
  titlePlaceholder: {
    width: '33.33%', // w-1/3
    height: 28, // h-7
    borderRadius: 8, // rounded-lg
    marginBottom: 16, // mb-4
  },
  sectionContainer: {
    marginBottom: 24, // mb-6
  },
  sectionHeader: {
    width: '50%', // w-1/2
    height: 24, // h-6
    borderRadius: 8, // rounded-lg
    marginBottom: 12, // mb-3
  },
  listContainer: {
    borderRadius: 12, // rounded-xl
    padding: 12, // p-3
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16, // gap-4
    paddingBottom: 12, // pb-3
    marginBottom: 12, // mb-3
    borderBottomWidth: 1, // border-b
  },
  circleBadge: {
    width: 32, // w-8
    height: 32, // h-8
    borderRadius: 16, // rounded-full
  },
  textStack: {
    flex: 1,
  },
  textShort: {
    width: '25%', // w-1/4
    height: 16, // h-4
    borderRadius: 4,
    marginBottom: 8, // mb-2
  },
  textLong: {
    width: '75%', // w-3/4
    height: 20, // h-5
    borderRadius: 4,
  },
});