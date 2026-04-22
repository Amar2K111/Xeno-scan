import { Text, View, StyleSheet } from "react-native";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";
import { useTheme } from "../../context/ThemeContext";

export const CardBadge = ({ badge, isUnlocked, isCurrent, progress }) => {
  const { colors, isDark } = useTheme();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);

  return (
    <View style={[
      styles.container, 
      { 
        backgroundColor: colors.card, 
        borderColor: colors.border 
      }
    ]}>
      <View style={styles.row}>
        {/* Badge Icon Container */}
        <View style={[
          styles.iconContainer,
          { 
            backgroundColor: isUnlocked 
              ? (isDark ? 'rgba(20, 83, 45, 0.2)' : '#f0fdf4') // green-900/20 : green-50
              : (isDark ? '#374151' : '#f3f4f6') // gray-700 : gray-100
          }
        ]}>
          <Text style={styles.iconText}>
            {isUnlocked ? badge.icon : '🔒'}
          </Text>
        </View>
        
        <View style={styles.mainContent}>
          <View style={styles.headerRow}>
            <Text style={[
              styles.title,
              { color: isUnlocked ? colors.foreground : colors.mutedForeground }
            ]}>
              {i18n.t(badge.title)}
            </Text>
            
            {isCurrent && (
              <View style={[
                styles.currentBadge,
                { backgroundColor: isDark ? 'rgba(20, 83, 45, 0.3)' : '#dcfce7' }
              ]}>
                <Text style={[styles.currentText, { color: colors.primary }]}>
                  {i18n.t("carddbadge_current")}
                </Text>
              </View>
            )}
          </View>
          
          <Text style={[styles.subtitle, { color: colors.foreground }]}>
            {i18n.t(badge.category)} • {badge.goal.toLocaleString()} {i18n.t("cardbadge_species")}
          </Text>
          
          {/* Progress Bar Section */}
          {!isUnlocked && progress !== null && progress !== undefined && (
            <View style={styles.progressSection}>
              <View style={[styles.progressBarBg, { backgroundColor: colors.background }]}>
                <View 
                  style={[
                    styles.progressBarFill, 
                    { 
                      backgroundColor: colors.primary,
                      width: `${Math.min(progress, 100)}%` 
                    }
                  ]}
                />
              </View>
              <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
                {progress.toFixed(0)}% {i18n.t("carddbadge_completed") ?? ""}
              </Text>
            </View>
          )}

          {/* Unlocked Footer */}
          {isUnlocked && !isCurrent && (
            <View style={styles.unlockedRow}>
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.unlockedText, { color: colors.primary }]}>
                {i18n.t("cardbadge_unlocked")}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12, // rounded-xl
    padding: 16, // p-4
    marginBottom: 12, // mb-3
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 64, // w-16
    height: 64, // h-16
    borderRadius: 12, // rounded-xl
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16, // mr-4
  },
  iconText: {
    fontSize: 24, // text-2xl
  },
  mainContent: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4, // mb-1
  },
  title: {
    fontSize: 18, // text-lg
    fontWeight: '600', // font-semibold
  },
  currentBadge: {
    paddingHorizontal: 8, // px-2
    paddingVertical: 4, // py-1
    borderRadius: 9999, // rounded-full
  },
  currentText: {
    fontSize: 12, // text-xs
    fontWeight: '500', // font-medium
  },
  subtitle: {
    fontSize: 14, // text-sm
    marginBottom: 8, // mb-2
  },
  progressSection: {
    marginTop: 8, // mt-2
  },
  progressBarBg: {
    height: 8, // h-2
    borderRadius: 9999, // rounded-full
    marginBottom: 4, // mb-1
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 8, // h-2
    borderRadius: 9999,
  },
  progressText: {
    fontSize: 12, // text-xs
  },
  unlockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4, // mt-1
  },
  dot: {
    width: 8, // w-2
    height: 8, // h-2
    borderRadius: 4,
    marginRight: 8, // mr-2
  },
  unlockedText: {
    fontSize: 14, // text-sm
    fontWeight: '500',
  }
});