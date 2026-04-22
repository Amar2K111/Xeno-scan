import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image, Text, Pressable, View, StyleSheet } from 'react-native';
import { memo } from 'react';
import { rarityColors } from '../../contants/rarity';
import { useTheme } from '../../context/ThemeContext';
import { scannerAsTheme } from '../../../utils/scannerTheme';

const CardComponent = ({ title, subtitle, onPress, image, rarity, variant = 'list', colorScheme = 'default' }) => {
  const { colors: themeColors } = useTheme();
  const colors = colorScheme === 'scanner' ? scannerAsTheme : themeColors;
  const isGrid = variant === 'grid';

  // rarity = clé brute (common, uncommon...) pour la couleur ; subtitle = texte affiché (peut être traduit)
  const rarityKey = rarity ?? subtitle;
  const accentColor = rarityColors[rarityKey] || colors.primary;

  if (isGrid) {
    return (
      <Pressable
        onPress={onPress}
        style={[styles.container, styles.containerGrid, { backgroundColor: colors.card }]}
      >
        <View style={styles.imageWrapperGrid}>
          {image ? (
            <Image source={{ uri: image }} style={styles.imageGrid} resizeMode="cover" />
          ) : (
            <View style={[styles.placeholderImageGrid, { backgroundColor: colors.muted }]}>
              <MaterialCommunityIcons name="image-outline" size={28} color={colors.primary} />
            </View>
          )}
        </View>
        <View style={styles.textContainerGrid}>
          <Text
            style={[styles.titleGrid, { color: colors.foreground }]}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {title}
          </Text>
          <Text
            style={[styles.subtitleGrid, { color: rarityColors[rarityKey] || colors.mutedForeground }]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable 
      onPress={onPress}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.leftSection}>
        {image ? (
          <Image
            source={{ uri: image }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholderImage}>
            <MaterialCommunityIcons 
              name="image-outline" 
              size={32} 
              color={colors.primary} 
            />
          </View>
        )}

        <View style={styles.textContainer}>
          <Text 
            style={[styles.title, { color: colors.foreground }]}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {title}
          </Text>
          <Text
            style={[
              styles.subtitle, 
              { color: rarityColors[rarityKey] ? rarityColors[rarityKey] : colors.mutedForeground }
            ]}
          >
            {subtitle}
          </Text>
        </View>
      </View>

      <MaterialCommunityIcons 
        name="chevron-right" 
        size={24} 
        color={accentColor}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 8, // p-2
    gap: 12, // gap-3
    alignItems: 'center',
    overflow: 'hidden',
    // shadow-sm
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    gap: 12, // gap-3
  },
  image: {
    width: 128, // w-32 (32 * 4)
    height: 96,  // h-24 (24 * 4)
    borderRadius: 12, // rounded-xl
  },
  placeholderImage: {
    width: 128,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    gap: 4, // gap-1
    flex: 1,
  },
  title: {
    fontSize: 18, // text-lg
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  subtitle: {
    textTransform: 'capitalize',
    fontSize: 14,
  },
  // Grid variant (2 columns)
  containerGrid: {
    flexDirection: 'column',
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  imageWrapperGrid: {
    width: '100%',
    aspectRatio: 4 / 3,
  },
  imageGrid: {
    width: '100%',
    height: '100%',
  },
  placeholderImageGrid: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 0,
  },
  textContainerGrid: {
    padding: 8,
    gap: 2,
  },
  titleGrid: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  subtitleGrid: {
    fontSize: 11,
    textTransform: 'capitalize',
  },
});

export default memo(CardComponent);