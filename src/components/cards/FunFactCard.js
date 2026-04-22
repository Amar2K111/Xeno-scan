import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext'; // Ajuste le chemin

export const FunFactCard = ({ 
  icon = "⚡", // Changé flash par un emoji par défaut pour l'exemple Text
  title, 
  description,
  color = "#000000"
}) => {
  const { colors } = useTheme();

  return (
    <View 
      style={[
        styles.container, 
        { backgroundColor: colors.card }
      ]}
    >
      <View style={styles.header}>
        {/* Le petit badge d'icône avec opacité dynamique */}
        <View 
          style={[
            styles.iconBadge, 
            { backgroundColor: color + '33' } // '33' en hex = 20% d'opacité
          ]}
        >
          <Text style={styles.iconText}>{icon}</Text>
        </View>

        <Text style={[styles.title, { color: colors.foreground }]}>
          {title}
        </Text>
      </View>

      <Text style={[styles.description, { color: colors.mutedForeground }]}>
        {description}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16, // rounded-2xl
    padding: 16, // p-4
    gap: 16, // gap-4
    // Conservation de tes ombres
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8, // gap-2
  },
  iconBadge: {
    padding: 8, // p-2
    borderRadius: 8, // rounded-lg
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 18, // text-lg
  },
  title: {
    fontSize: 18, // text-lg
    fontWeight: '600', // font-semibold
  },
  description: {
    fontSize: 14, // Par défaut
    lineHeight: 20, // Améliore la lisibilité du texte long
  },
});