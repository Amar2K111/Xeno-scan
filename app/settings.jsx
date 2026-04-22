import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  Text,
  View,
  StyleSheet,
  Pressable
} from 'react-native';
import CardSetting from '../components/cards/CardSetting';
import LanguageSelector from '../components/views/LanguageSelectorView';
import SecondaryTextView from '../components/views/SecondaryTextView';
import { useTranslation } from '../context/TranslationContext';
import { useDatabase } from '../hook/useDatabase';
import { useI18n } from '../hook/usei18n';
import { useTheme } from '../context/ThemeContext';
import {
  getFileBase64, handleExportData, handleImportTasks,
  openPrivacyPolicy, openTermsOfUse, safeParseJson, saveBase64ToFile }
  from "../utils/functions";
import LanguageModalPicker from '../components/views/LanguageModalPicker';
import { languages } from '../utils/language';
import { useLanguageSelector } from '../hook/useLanguageSelector';
import { useAuth } from '@/src/context/AuthContext';
import { useSubscriptionSettings } from '@/src/hook/useSubscriptionSettings';

const APP_VERSION = Constants.expoConfig?.version || Constants.manifest?.version;

const SettingsScreen = () => {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  const { deleteAccount, user, session } = useAuth();
  const {
    hasPremium,
    stripeCustomerId,
    portalBusy,
    handleManageSubscription,
  } = useSubscriptionSettings();

  const handleDeletePress = () => {

    if (!user || !session) {
      alert("Attempted deletion without a logged-in user");
      return;
    }

    Alert.alert(
      "Delete account",
      "This action is irreversible. All your data will be erased.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: async () => {
            try {
              await deleteAccount();
            } catch (e) {
              Alert.alert("Error", "Account cannot be deleted.");
            }
          } 
        }
      ]
    );
  };


  const darkMode = isDark;

  const {
    modalVisible, defaultLang, targetData, 
    openLanguageModal, closeLanguageModal, 
    handleLanguageSelect 
  } = useLanguageSelector();

  const handleRateApp = () => {
    const iosAppId = "6746264573";
    const androidPackageName = "com.codinghub.treeidentifier";
    if (Platform.OS === "ios") {
      Linking.openURL(`itms-apps://itunes.apple.com/app/id${iosAppId}?action=write-review`);
    } else {
      Linking.openURL(`market://details?id=${androidPackageName}`);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background}]}>
      <ScrollView style={styles.flex1}>
        <View style={styles.contentWrapper}>
            
          <View style={styles.sectionGap}>
            <SecondaryTextView title={i18n.t("settings_language")} />
            <View style={[styles.cardContainer, { backgroundColor: colors.card }]}>
              <LanguageSelector openLanguageModal={openLanguageModal} targetData={targetData}/>
            </View>
          </View>

          {user ? (
            <View style={styles.sectionGap}>
              <SecondaryTextView title={i18n.t("settings_subscription")} />
              <View style={[styles.cardContainer, { backgroundColor: colors.card }]}>
                <CardSetting
                  title={
                    hasPremium
                      ? i18n.t("settings_subscription_manage")
                      : i18n.t("settings_subscription_get")
                  }
                  description={
                    hasPremium
                      ? stripeCustomerId
                        ? i18n.t("settings_subscription_hint_stripe")
                        : i18n.t("settings_subscription_hint_store")
                      : i18n.t("settings_subscription_get_hint")
                  }
                  icon={hasPremium ? "card-outline" : "diamond-outline"}
                  onPress={() => {
                    if (portalBusy) return;
                    if (hasPremium) handleManageSubscription();
                    else router.push("/paywall");
                  }}
                  darkMode={darkMode}
                  disabled={portalBusy}
                />
              </View>
            </View>
          ) : null}

          <View style={styles.sectionGap}>
            <SecondaryTextView title={i18n.t("settings_support")} />
            <View style={[styles.cardContainer, { backgroundColor: colors.card }]}>
              <CardSetting
                title={i18n.t("settings_rate_title")}
                description={i18n.t("settings_rate_description")}
                icon="star-outline"
                onPress={handleRateApp}
                darkMode={darkMode}
              />
            </View>
          </View>
        
          <View style={styles.sectionGap}>
            <SecondaryTextView title={i18n.t("settings_about")} />
            <View style={[styles.cardContainer, { backgroundColor: colors.card }]}>
              <CardSetting
                title={i18n.t("settings_terms_title")}
                icon="document-text-outline"
                description={i18n.t("settings_terms_description")}
                onPress={openTermsOfUse}
                darkMode={darkMode}
                isBorderBottom
              />
              <CardSetting
                title={i18n.t("settings_policy_title")}
                icon="shield-checkmark-outline"
                description={i18n.t("settings_policy_description")}
                onPress={openPrivacyPolicy}
                darkMode={darkMode}
                isBorderBottom
              />
            </View>

            <Pressable
              style={[styles.deleteButton, { marginTop: 10 }]}
              onPress={handleDeletePress}
            >
              <Text style={styles.deleteText}>
                {i18n.t("supprimer_compte")}
              </Text>
            </Pressable>
            
          </View>

          <Text style={[styles.versionText, { color: colors.mutedForeground }]}>
            {i18n.t("settings_version")} {APP_VERSION}
          </Text>
        
        </View>
      </ScrollView>
      
      <LanguageModalPicker
        visible={modalVisible}
        onClose={closeLanguageModal}
        onSelect={handleLanguageSelect}
        languages={languages}
        currentLanguage={targetLanguage}
        defaultLanguage={defaultLang}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex1: {
    flex: 1,
  },
  contentWrapper: {
    padding: 16,
    gap: 24,
    paddingBottom: 40,
  },
  sectionGap: {
    gap: 8,
  },
  cardContainer: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  versionText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },

  deleteButton: {
  alignSelf: 'flex-start',
  paddingVertical: 4,
},
deleteText: {
  color: '#FF4444', // Rouge danger
  fontSize: 13,
  fontWeight: '500',
  textDecorationLine: 'underline',
},
});

export default SettingsScreen;
