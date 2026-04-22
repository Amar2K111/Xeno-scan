import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Text, Pressable, View, StyleSheet } from 'react-native';
import { useTranslation } from '../../context/TranslationContext';
import { useI18n } from '../../hook/usei18n';
import { useTheme } from '../../context/ThemeContext'; // Import du thème

const CatalogView = () => {
  const router = useRouter();
  const { colors } = useTheme();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);

  return (
    <Pressable 
      onPress={() => router.push('/collection')}
      style={[
        styles.touchable,
        {
          backgroundColor: colors.card,
          borderColor: colors.border + '55',
        }
      ]}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={[styles.iconCircle, { backgroundColor: colors.primary }]}>
            <MaterialCommunityIcons name="car" size={24} color={colors.primaryForeground} />
          </View>
          <View style={[styles.chevronCircle, { backgroundColor: colors.border + '88' }]}>
            <Ionicons name="chevron-forward" size={18} color={colors.foreground} />
          </View>
        </View>
        
        {/* Content */}
        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.foreground }]}>{i18n.t("catalog_title")}</Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>{i18n.t("catalog_description")}</Text>
        </View>
        
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  touchable: {
    borderRadius: 16, // rounded-2xl
    overflow: 'hidden',
    borderWidth: 1,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  container: {
    padding: 20, // p-5
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20, // mb-5
  },
  iconCircle: {
    borderRadius: 999, // rounded-full
    padding: 8, // p-2
  },
  chevronCircle: {
    borderRadius: 999, // rounded-full
    padding: 4, // p-1
  },
  content: {
    marginBottom: 8, // mb-2
  },
  title: {
    fontSize: 20, // text-xl
    fontWeight: 'bold',
  },
  description: {
    fontSize: 14, // text-sm
    marginTop: 4, // mt-1
  },
});

export default CatalogView;