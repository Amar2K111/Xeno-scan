import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext'; // Ajuste le chemin

export const StatCard = ({ number, label, icon, color = '#6366f1' }) => {
  const { colors } = useTheme();

  return (
    <View 
      style={[
        styles.container, 
        { backgroundColor: colors.card } // Utilisation de colors.card (ton foreground light/dark)
      ]}
    >
      <View style={styles.contentRow}>
        
        <View style={styles.leftColumn}>
          <View style={styles.iconWrapper}>
            <Text style={styles.iconText}>{icon || '📊'}</Text>
          </View>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            {label}
          </Text>
        </View>

        <View style={styles.rightColumn}>
          <Text 
            style={[styles.numberText, { color: color }]}
          >
            {number}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 16, // rounded-2xl
    overflow: 'hidden',
    // On garde ton ombre personnalisée
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  contentRow: {
    padding: 16, // p-4
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  leftColumn: {
    gap: 8, // gap-2
    flex: 1,
  },
  iconWrapper: {
    width: 40, // w-10
    height: 40, // h-10
    borderRadius: 12, // rounded-xl
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 20, // text-xl
  },
  label: {
    fontSize: 12, // text-xs
    fontWeight: '600', // font-semibold
    textTransform: 'uppercase', // uppercase
    letterSpacing: 0.5, // tracking-wide
  },
  rightColumn: {
    alignItems: 'end',
  },
  numberText: {
    fontSize: 24, // text-2xl
    fontWeight: 'bold', // Optionnel, mais souvent mieux pour des stats
  },
});