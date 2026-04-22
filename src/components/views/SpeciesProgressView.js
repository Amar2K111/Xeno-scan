import { useRouter } from "expo-router";
import { Pressable, Text, View, StyleSheet } from "react-native";
import { speciesBadges } from "../../contants/speciesBadge";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";
import { useTheme } from "../../context/ThemeContext";

const SpeciesProgressScreen = ({ speciesDiscovered = 0 }) => {
  const { colors, isDark } = useTheme();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const router = useRouter();

  // Logique métier préservée à 100%
  const currentBadge =
    speciesBadges.filter((b) => speciesDiscovered > b.goal).pop() || speciesBadges[0];

  const nextBadge = speciesBadges.find((b) => b.goal > speciesDiscovered);
  const maxGoal = nextBadge ? nextBadge.goal : currentBadge.goal;
  const progress = Math.min(speciesDiscovered / maxGoal, 1);

  return (
    <Pressable 
      style={({ pressed }) => [
        styles.container, 
        { 
          backgroundColor: colors.card, 
          borderColor: colors.border,
          opacity: pressed ? 0.9 : 1
        }
      ]} 
      onPress={() => router.push('/(tabs)/me')}
    >
      <View style={styles.headerRow}>
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {i18n.t(currentBadge?.title)}
          </Text>
          <Text style={[styles.statsText, { color: colors.mutedForeground }]}>
            {speciesDiscovered} / {maxGoal} {i18n.t("speciesprogress_unity")}
          </Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            {nextBadge
              ? (i18n.t("speciesprogress_description"))
                  .toString()
                  .replace("${value}$", maxGoal - speciesDiscovered)
                  .replace("${nextbadge_title}$", i18n.t(nextBadge?.title))
              : i18n.t("speciesprogress_congratulation")
            } 
          </Text>
        </View>

        {/* Badge actuel */}
        <View style={[
          styles.badgeCircle, 
          { backgroundColor: isDark ? 'rgba(20, 83, 45, 0.3)' : '#dcfce7' }
        ]}>
          <Text style={styles.badgeIcon}>{currentBadge?.icon}</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.progressRow}>
        <View style={[styles.progressBarBackground, { backgroundColor: isDark ? '#374151' : '#e5e7eb' }]}>
          <View
            style={[
              styles.progressBarFill,
              { 
                width: `${progress * 100}%`,
                backgroundColor: colors.primary 
              }
            ]}
          />
        </View>

        {nextBadge && (
          <View style={styles.nextBadgeIconContainer}>
            <Text style={styles.nextBadgeIcon}>{nextBadge?.icon}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 16, // px-4
    paddingVertical: 20, // py-5
    borderRadius: 16, // rounded-2xl
    borderWidth: 1,
    // shadow-md
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16, // mb-4
  },
  textContainer: {
    flex: 1,
    paddingRight: 8, // pr-2
  },
  title: {
    fontSize: 18, // text-lg
    fontWeight: 'bold',
    marginBottom: 4, // mb-1
  },
  statsText: {
    fontSize: 14, // text-sm
    marginBottom: 8, // mb-2
  },
  description: {
    fontSize: 14, // text-sm
  },
  badgeCircle: {
    width: 64, // w-16
    height: 64, // h-16
    borderRadius: 32, // rounded-full
    alignItems: 'center',
    justifyContent: 'center',
    // shadow-md
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  badgeIcon: {
    fontSize: 30, // text-3xl
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8, // gap-2
  },
  progressBarBackground: {
    flex: 1,
    height: 12, // h-3
    borderRadius: 9999, // rounded-full
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 12, // h-3
    borderRadius: 9999,
  },
  nextBadgeIconContainer: {
    width: 32, // w-8
    height: 32, // h-8
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBadgeIcon: {
    fontSize: 18, // text-lg
  },
});

export default SpeciesProgressScreen;