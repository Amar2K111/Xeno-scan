import React, { memo } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../context/TranslationContext';
import { useI18n } from '../../hook/usei18n';
import { scannerAsTheme } from '../../../utils/scannerTheme';

const SearchBarViewInner = ({
  value,
  onChangeText,
  placeholder,
  onClear,
  variant = 'default',
  ...props
}) => {
  const { colors: themeColors } = useTheme();
  const colors = variant === 'scanner' ? scannerAsTheme : themeColors;
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const placeholderText = placeholder ?? i18n.t("search_placeholder");

  const handleClear = () => {
    onChangeText('');
    if (onClear) onClear();
  };

  return (
    <View style={[
      styles.container, 
      { 
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border || 'transparent' // Ajoute de la définition
      }
    ]}>
      <Ionicons name="search" size={20} color={colors.mutedForeground} style={styles.icon} />
      
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholderText}
        placeholderTextColor={colors.mutedForeground}
        style={[styles.input, { color: colors.foreground }]}
        clearButtonMode="while-editing" // Marche seulement sur iOS
        autoCapitalize="none"
        autoCorrect={false}
        {...props}
      />

      {/* Bouton "Clear" personnalisé pour Android & iOS (plus de contrôle) */}
      {value.length > 0 && (
        <TouchableOpacity onPress={handleClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
      )}
    </View>
  );
};

export const SearchBarView = memo(SearchBarViewInner);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 50, // Hauteur fixe pour une meilleure consistance
    borderRadius: 12, // Un peu plus arrondi pour un look moderne
    marginVertical: 8,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    height: '100%',
    paddingVertical: 0, // Évite des décalages sur Android
  },
});