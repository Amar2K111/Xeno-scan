import { useCallback, useEffect, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import BottomSheet, { BottomSheetScrollView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from "../../context/ThemeContext";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";

const ContentBottomSheet = ({ visible, item }) => {
  const { colors } = useTheme();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['70%', '90%'], []);

  // Logique de visibilité calquée sur ton LanguageModalPicker.js
  useEffect(() => {
    if (visible && item) {
      bottomSheetRef.current?.snapToIndex(0);
    } else {
      bottomSheetRef.current?.close();
    }
  }, [visible, item]);

  const onClose = () => {
    bottomSheetRef.current?.close();
  }
  const renderBackdrop = useCallback(
    props => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
      />
    ),
    []
  );


  if (!item) return null;

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose={true}
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: colors.background }}
      handleIndicatorStyle={{ backgroundColor: colors.foreground + "40" }}
    >
      <BottomSheetScrollView 
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* IMAGE : Inspirée de ta photo (style collection de roches) */}
        {item.image_url && (
          <View style={styles.imageWrapper}>
            <Image source={{ uri: item.image_url }} style={styles.cardImage} />
            
          </View>
        )}

        <View style={styles.textSection}>
          {/* LABEL / SUBTITLE */}
          <View style={styles.badgeRow}>
            <View style={[styles.typeBadge, { backgroundColor: item.color + "15" }]}>
              <Ionicons name={item.icon} size={14} color={item.color} />
              <Text style={[styles.typeText, { color: item.color }]}>
                {item.subtitle}
              </Text>
            </View>
          </View>

          {/* TITRE PRINCIPAL */}
          <Text style={[styles.mainTitle, { color: colors.foreground }]}>
            {item.title}
          </Text>

          {/* LIGNE DE SÉPARATION : Comme dans ton LanguageModalPicker */}
          <View style={[styles.separator, { backgroundColor: colors.border }]} />

          {/* DESCRIPTION */}
          <Text style={[styles.descriptionText, { color: colors.foreground }]}>
            {item.content}
          </Text>

          {/* BOUTON D'ACTION : Même style que "Cancel" dans ton exemple */}
          <TouchableOpacity
            onPress={onClose}
            style={[styles.confirmButton, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.confirmButtonText, { color: colors.primaryForeground }]}>
              {i18n.t("modal_got_it")}
            </Text>
          </TouchableOpacity>
        </View>
      </BottomSheetScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    paddingBottom: 40,
  },
  imageWrapper: {
    width: '100%',
    height: 200,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  closeOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 20,
    padding: 4,
  },
  textSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 6,
  },
  typeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 16,
  },
  separator: {
    height: 1,
    width: '100%',
    marginBottom: 16,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
    opacity: 0.8,
  },
  confirmButton: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ContentBottomSheet;