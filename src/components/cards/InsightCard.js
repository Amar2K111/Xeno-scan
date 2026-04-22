import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext'; // Ajuste le chemin

export const InsightCard = ({ 
  icon = "trending-up",
  title, 
  description, 
  color = "#000000",
  stats = [] 
}) => {
  const { colors } = useTheme();

  return (
    <View 
      style={[
        styles.container, 
        { backgroundColor: colors.card }
      ]}
    >
      {/* Header Section */}
      <View style={styles.header}>
        <View 
          style={[
            styles.iconWrapper, 
            { backgroundColor: color + '33' } // Opacité 20%
          ]}
        >
          <Ionicons name={icon} size={24} color={color} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {title}
        </Text>
      </View>

      {/* Description */}
      <Text style={[styles.description, { color: colors.mutedForeground }]}>
        {description}
      </Text>

      {/* Stats Section */}
      <View style={styles.statsRow}>
        {stats.map((stat, index) => (
          <View 
            key={index} 
            style={[
              styles.statBadge, 
              { backgroundColor: colors.background }
            ]}
          >
            <Text style={[styles.statNumber, { color: colors.primary }]}>
              {stat.number}
            </Text>
            <Text 
              style={[styles.statLabel, { color: colors.mutedForeground }]}
              numberOfLines={1}
            >
              {stat.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12, // rounded-xl
    padding: 16, // p-4
    gap: 12, // gap-3
    // Ton système d'ombre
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
  iconWrapper: {
    padding: 8, // p-2
    borderRadius: 8, // rounded-lg
  },
  title: {
    fontSize: 18, // text-lg
    fontWeight: '600', // font-semibold
  },
  description: {
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16, // gap-4
  },
  statBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8, // gap-2
    padding: 10, // p-2.5
    borderRadius: 12, // rounded-xl
  },
  statNumber: {
    fontSize: 16, // text-base
    fontWeight: '700', // font-bold
  },
  statLabel: {
    fontSize: 14, // text-sm
    flex: 1,
    textTransform: 'capitalize',
  },
});