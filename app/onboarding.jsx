import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Image, Text, View, StyleSheet, Dimensions, TouchableOpacity, Platform, Alert, ActivityIndicator } from 'react-native';
import { useTranslation } from "../context/TranslationContext";
import { useI18n } from "../hook/usei18n";
import { useDatabase } from "../hook/useDatabase";
import { useEffect, useMemo, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/src/context/AuthContext';

const { width, height } = Dimensions.get('window');

const POST_AUTH_REDIRECT = 'post_auth_redirect';

/**
 * Onboarding artwork (intro + “photograph labels” screen). Replace the PNG on disk to change it.
 * Project path: assets/assets/onboarding-hero.png
 */
const ONBOARDING_HERO_IMAGE = require('../assets/assets/onboarding-hero.png');

const OnboardingScreen = () => {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const { migrateAnalyseAddCarFields } = useDatabase();
  const insets = useSafeAreaInsets();

  const { user, loading: authLoading, signInWithGoogle, signInWithApple, signOut } = useAuth();
  const [authInFlight, setAuthInFlight] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  const pages = useMemo(() => {
    const allPages = [
      { id: 'intro', type: 'intro', image: ONBOARDING_HERO_IMAGE },
      {
        id: 'level',
        type: 'question',
        titleKey: 'onboarding_level_title',
        subtitleKey: 'onboarding_level_subtitle',
        optionsKeys: ['onboarding_level_beginner', 'onboarding_level_intermediate', 'onboarding_level_expert']
      },
      {
        id: 'goal',
        type: 'question',
        titleKey: 'onboarding_goal_title',
        subtitleKey: 'onboarding_goal_subtitle',
        optionsKeys: ['onboarding_goal_identify', 'onboarding_goal_collection', 'onboarding_goal_learn']
      },
      {
        id: 'frequency',
        type: 'question',
        titleKey: 'onboarding_frequency_title',
        subtitleKey: 'onboarding_frequency_subtitle',
        optionsKeys: ['onboarding_frequency_daily', 'onboarding_frequency_weekly', 'onboarding_frequency_occasionally']
      },
      {
        id: 'source',
        type: 'question',
        titleKey: 'onboarding_source_title',
        subtitleKey: 'onboarding_source_subtitle',
        optionsKeys: ['onboarding_source_tiktok', 'onboarding_source_instagram', 'onboarding_source_youtube', 'onboarding_source_friend']
      },
      {
        id: 'source_continue',
        type: 'continue_only'
      },
      {
        id: 'google',
        type: 'google',
        titleKey: 'onboarding_create_account'
      }
    ];

    return allPages;
  }, [user]); // Important : on ajoute 'user' en dépendance

  const totalPages = pages.length;

  useEffect(() => {
    migrateAnalyseAddCarFields();
  }, []);

  useEffect(() => {
    if (user && currentPage?.id === 'google') {
      handleNext();
    }
  }, [user, currentIndex]);

  const handleNext = () => {
    if (currentIndex < totalPages - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      AsyncStorage.removeItem(POST_AUTH_REDIRECT).catch(() => {});
      router.replace('/paywall');
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
  };

  const currentPage = pages[currentIndex];
  const selectedAnswer = currentPage?.id ? answers[currentPage.id] : null;
  const requiresAnswer = currentPage?.type === 'question';
  const showFooter = currentPage?.type !== 'google';

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundColor, paddingTop: insets.top }]}>
      
      {/* HEADER DYNAMIQUE */}
      {currentIndex > 0 && (
        <View style={styles.headerWrapper}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.foreground} />
          </TouchableOpacity>
        </View>
      )}

      {/* CONTENU CONDITIONNEL */}
      <View style={styles.contentContainer}>
        {!currentPage ? (
    null // Or a Loading Spinner
  ) :currentPage.type === 'question' ? (
          <View style={styles.genderWrapper}>
            <Text style={[styles.titleText, styles.questionTitleText, { color: colors.foreground }]}>
              {i18n.t(currentPage.titleKey)}
            </Text>
            <Text style={[styles.subtitleText, styles.questionSubtitleText, { color: colors.mutedForeground }]}>
              {i18n.t(currentPage.subtitleKey)}
            </Text>

            <View style={styles.optionsContainer}>
              {currentPage.optionsKeys.map((key) => {
                const option = i18n.t(key);
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => setAnswers(prev => ({ ...prev, [currentPage.id]: option }))}
                    style={[
                      styles.genderOption,
                      { 
                        backgroundColor: isDark ? '#141418' : '#E6E7EC',
                        borderColor: selectedAnswer === option ? colors.primary : 'transparent',
                        borderWidth: 2
                      }
                    ]}
                  >
                    <Text style={[styles.genderLabel, { color: colors.foreground }]}>{option}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : currentPage.type === 'google' ? (
          <View style={styles.googleWrapper}>
            <Text style={[styles.titleText, styles.questionTitleText, { color: colors.foreground }]}>
              {i18n.t(currentPage.titleKey)}
            </Text>

            <View style={styles.googleActions}>
              <TouchableOpacity
                disabled={authInFlight}
                style={[
                  styles.googleButton,
                  { backgroundColor: authInFlight ? colors.border : colors.primary },
                ]}
                onPress={async () => {
                  if (authInFlight) return;
                  console.log('[Onboarding/Google] Sign-in pressed', { platform: Platform.OS });
                  try {
                    setAuthInFlight(true);
                    await AsyncStorage.setItem(POST_AUTH_REDIRECT, '/paywall');
                    console.log('[Onboarding/Google] POST_AUTH_REDIRECT stored → /paywall');
                    await signInWithGoogle();
                    console.log('[Onboarding/Google] signInWithGoogle finished (no throw)');
                  } catch (e) {
                    console.error('[Onboarding/Google] signInWithGoogle failed', e?.message ?? e, e);
                    Alert.alert(
                      'Login interrupted',
                      'Google sign-in did not complete. Please finish the Google flow and return to the app.'
                    );
                  } finally {
                    setAuthInFlight(false);
                  }
                }}
              >
                {authInFlight ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons name="logo-google" size={20} color="#fff" />
                )}
                <Text style={styles.googleButtonText}>
                  {authInFlight ? 'Connecting...' : i18n.t("onboarding_sign_google")}
                </Text>
              </TouchableOpacity>

              { Platform.OS === "ios" && 
                <TouchableOpacity
                  style={[styles.googleButton, { backgroundColor: colors.primary }]}
                  onPress={async () => {
                    await AsyncStorage.setItem(POST_AUTH_REDIRECT, '/paywall');
                    await signInWithApple();
                  }}
                >
                  <Ionicons name="logo-apple" size={20} color="#fff" />
                  <Text style={styles.googleButtonText}>{i18n.t("onboarding_sign_apple")}</Text>
                </TouchableOpacity>
              }
            </View>
          </View>
        ) : currentPage.type === 'continue_only' ? (
          <View style={styles.continueOnlyWrapper}>
            <Text style={[styles.continueOnlyTitle, { color: colors.foreground }]}>
              {i18n.t("onboarding_scan_pro")}
            </Text>
            <Text style={[styles.continueOnlySubtitle, { color: colors.mutedForeground }]}>
              {i18n.t("onboarding_scan_pro_subtitle")}
            </Text>
            <Image
              source={ONBOARDING_HERO_IMAGE}
              style={styles.continueOnlyImage}
              resizeMode="contain"
            />
          </View>
        ) : (
          <View style={styles.introWrapper}>
            <View style={styles.introTopBlock}>
              <View style={styles.introBrandRow}>
                <Text style={[styles.introBrandText, { color: colors.foreground }]}>Xeno Scan</Text>
                <Image source={currentPage.image} style={styles.introLogo} resizeMode="contain" />
              </View>
              <Text style={[styles.introTagline, { color: colors.mutedForeground }]}>
                {i18n.t("onboarding_intro_tagline")}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* FOOTER */}
      {showFooter && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
          <TouchableOpacity 
            disabled={requiresAnswer && !selectedAnswer}
            style={[
              styles.button, 
              { backgroundColor: (requiresAnswer && !selectedAnswer) ? colors.border : colors.primary }
            ]} 
            onPress={handleNext}
          >
            <Text style={styles.buttonText}>{i18n.t("onboarding_continue")}</Text>
          </TouchableOpacity>
          
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 25 },
  headerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    marginTop: 6,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  contentContainer: { flex: 1, marginTop: 20 },
  introWrapper: { flex: 1, alignItems: 'center' },
  introTopBlock: {
    marginTop: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderWrapper: { flex: 1, paddingTop: 20 },
  googleWrapper: { flex: 1, paddingTop: 20 },
  continueOnlyWrapper: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  continueOnlyTitle: {
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 18,
  },
  continueOnlySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  continueOnlyImage: {
    width: '86%',
    maxWidth: 360,
    height: height * 0.38,
  },
  image: { width: width * 0.7, height: height * 0.3, marginBottom: 40 },
  introBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  introBrandText: {
    fontSize: 50,
    fontWeight: '700',
    marginRight: 16,
    textTransform: 'lowercase',
  },
  introLogo: {
    width: 48,
    height: 48,
  },
  introTagline: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
  },
  titleText: { fontSize: 34, fontWeight: '700' },
  subtitleText: { fontSize: 16, lineHeight: 24, marginBottom: 30 },
  questionTitleText: { textAlign: 'center' },
  questionSubtitleText: { textAlign: 'center' },
  optionsContainer: { gap: 12 },
  genderOption: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  genderLabel: { fontSize: 18, fontWeight: '500' },
  googleActions: {
    marginTop: 210,
    gap: 12,
  },
  googleButton: {
    width: '100%',
    borderRadius: 999,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  googleButtonText: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '600',
  },
  footer: { alignItems: 'center', gap: 15 },
  button: { width: '100%', paddingVertical: 16, borderRadius: 100, alignItems: 'center' },
  buttonText: { color: '#FFF', fontSize: 18, fontWeight: '600' },
  textFooter: { fontSize: 15 },
  textSign: { fontWeight: 'bold', textDecorationLine: 'underline' }
});

export default OnboardingScreen;