import { Image, Pressable, Text, View, StyleSheet } from 'react-native';
import { useTranslation } from '../../context/TranslationContext';
import { useI18n } from '../../hook/usei18n';
import { useTheme } from '../../context/ThemeContext';
import ProgressBar from './ProgressBarView';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ImageCaptureScreen = ({ capturedImage, isLoading, loadingProgress = 0, error, onReset }) => {
  const { colors, isDark } = useTheme();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const insets = useSafeAreaInsets();
  
  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      
      {/* Header / Logo Section */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <View style={styles.iconContainer}>
            <Image 
              source={require("../../../assets/iconApp.png")} 
              style={[styles.logoIcon, { tintColor: isDark ? "#FFFFFF" : "#000000" }]}
            />
          </View>
          <Text style={[styles.brandTitle, { color: colors.foreground }]}>
            Xeno Scan
          </Text>
        </View>
      </View>

      {/* Content Section */}
      <View style={styles.content}>
        
        {/* Preview Image Container */}
        <View style={styles.imageWrapper}>
          <View style={[styles.imageCard, { backgroundColor: colors.card }]}>
            <Image
              source={{ uri: capturedImage }}
              style={styles.capturedImage}
              resizeMode="cover"
            />
          </View>
          
          {/* Decorative Indicator (Pulse Dot) */}
          <View style={[styles.indicatorDot, { backgroundColor: colors.primary }]}>
            <View style={styles.innerDot} />
          </View>
        </View>
        
        {/* Loading State */}
        {(isLoading && !error) && (
          <View style={styles.progressContainer}>
            <ProgressBar 
              progress={loadingProgress / 100} 
              plantImage={require("../../../assets/iconApp.png")} 
            />
          </View>
        )}

        {/* Error State */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>
              {error}
            </Text>
            <Pressable 
              onPress={() => onReset()} 
              style={({ pressed }) => [
                styles.resetButton, 
                { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <Text style={styles.resetButtonText}>
                {i18n.t("image_reset")}
              </Text>
            </Pressable>
          </View>
        )}
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  header: {
    pt: 48, // pt-12 (12 * 4)
    pb: 32, // pb-8
    px: 24, // px-6
  },
  logoRow: {
    flexDirection: 'row',
    itemsCenter: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 28,
    height: 28,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoIcon: {
    width: 32,
    height: 32,
  },
  brandTitle: {
    fontSize: 24, // text-2xl
    fontWeight: '500',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32, // px-8
    gap: 32, // gap-8
  },
  imageWrapper: {
    width: '100%',
    maxWidth: 320, // max-w-xs
    position: 'relative',
  },
  imageCard: {
    borderRadius: 24, // rounded-3xl
    padding: 8, // p-2
  },
  capturedImage: {
    width: '100%',
    aspectRatio: 1, // aspect-square
    borderRadius: 16, // rounded-2xl
  },
  indicatorDot: {
    position: 'absolute',
    bottom: -16, // -bottom-4
    right: -8,   // -right-2
    borderRadius: 999,
    padding: 8,
  },
  innerDot: {
    width: 8,
    height: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
  },
  progressContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    gap: 8,
    width: '100%',
  },
  errorText: {
    color: '#ef4444', // red-500
    textAlign: 'center',
    fontSize: 14,
  },
  resetButton: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 18, // text-lg
    fontWeight: '600',
  },
});

export default ImageCaptureScreen;