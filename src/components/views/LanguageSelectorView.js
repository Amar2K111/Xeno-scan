import { Ionicons } from '@expo/vector-icons';
import {
  Text,
  View,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const LanguageSelector = ({openLanguageModal, targetData, }) => {
      
  const { colors } = useTheme();

  return (
      <View style={styles.overflowHidden}>
        <Pressable
          onPress={openLanguageModal}
          activeOpacity={0.7}
          style={[
            styles.button, 
            { backgroundColor: colors.card } // Remplace bg-light-foreground / dark-foreground
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={styles.rowGap}>
              <Text style={styles.flagText}>{targetData?.flag}</Text>   
              <Text style={[styles.languageName, { color: colors.foreground }]}>
                {targetData?.name}
              </Text>                          
            </View>
            <Ionicons name="chevron-down" size={16} color="#9CA3AF" />
          </View>
        </Pressable>
      </View>
  );
};

const styles = StyleSheet.create({
  overflowHidden: {
    overflow: 'hidden',
  },
  button: {
    padding: 12,       // p-3
    marginRight: 12,   // mr-3
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center', // Corrigé ci-dessous
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowGap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,           // gap-3
  },
  flagText: {
    fontSize: 24,      // text-2xl
  },
  languageName: {
    fontWeight: '600', // font-semibold
  },
});

export default LanguageSelector;