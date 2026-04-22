import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Text, TouchableOpacity, StyleSheet, View } from 'react-native';
import BottomSheet, { BottomSheetScrollView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from "../../context/ThemeContext";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";

const LanguageModalPicker = ({ 
  visible, 
  onClose, 
  onSelect, 
  languages, 
  currentLanguage, 
  defaultLanguage 
}) => {
  const { colors, isDark } = useTheme();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const bottomSheetRef = useRef(null);
  
  const snapPoints = useMemo(() => ['90%'], []);

  // Synchronisation de l'état visible avec le BottomSheet
  useEffect(() => {
    if (visible) {
      bottomSheetRef.current?.expand();
    } else {
      bottomSheetRef.current?.close();
    }
  }, [visible]);

  // Tri : La langue actuelle apparaît en premier
  const sortedLanguages = useMemo(() => {
    return [...languages].sort((a, b) => {
      if (a.code === currentLanguage) return -1;
      if (b.code === currentLanguage) return 1;
      return 0;
    });
  }, [languages, currentLanguage]);

  const renderBackdrop = useCallback(
    props => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        onPress={onClose}
      />
    ),
    []
  );

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose={true}
      onClose={onClose}
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: colors.card }}
      handleIndicatorStyle={{ backgroundColor: colors.border }}
    >
      <BottomSheetScrollView
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>
          {i18n.t("modal_choose_language")}
        </Text>

        {sortedLanguages.map((lang) => {
          const isSelected = lang.code === currentLanguage;
          const isDefault = lang.code === defaultLanguage && lang.code !== 'en';

          return (
            <TouchableOpacity
              key={lang.code}
              onPress={() => {
                onSelect(lang.code);
                onClose();
              }}
              style={[
                styles.languageItem,
                isSelected && { 
                  backgroundColor: isDark ? colors.background : '#F0F9FF', 
                  borderRadius: 12 
                }
              ]}
            >
              <View style={styles.rowCenter}>
                <Text style={styles.flagText}>{lang.flag}</Text>
                <Text style={[
                  styles.languageName, 
                  { color: isSelected ? colors.primary : colors.foreground },
                  isSelected && styles.semiBold
                ]}>
                  {lang.name}
                </Text>
                
                {isDefault && (
                  <View style={[styles.defaultBadge, { backgroundColor: isDark ? colors.border : '#DCFCE7' }]}>
                    <Text style={[styles.defaultBadgeText, { color: isDark ? colors.mutedForeground : '#15803D' }]}>
                      {i18n.t("modal_default_badge")}
                    </Text>
                  </View>
                )}
              </View>
              
              {isSelected && (
                <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
              )}
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          onPress={onClose}
          style={[styles.cancelButton, { backgroundColor: colors.background }]}
        >
          <Text style={[styles.cancelButtonText, { color: colors.mutedForeground }]}>
            {i18n.t("modal_cancel")}
          </Text>
        </TouchableOpacity>
      </BottomSheetScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    paddingTop: 8,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 20,
  },
  languageItem: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flagText: {
    fontSize: 24,
    marginRight: 12,
  },
  languageName: {
    fontSize: 16,
  },
  semiBold: {
    fontWeight: '600',
  },
  defaultBadge: {
    marginLeft: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 99,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  cancelButton: {
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 16,
  },
  cancelButtonText: {
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default LanguageModalPicker;