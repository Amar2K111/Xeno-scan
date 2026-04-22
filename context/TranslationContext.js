import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';

const LANGUAGE_STORAGE_KEY = '@app_target_language';
const DEVICE_LOCALE_AT_SAVE_KEY = '@app_device_locale_at_save';

function getDeviceLang() {
  const locale = Localization.getLocales?.()?.[0]?.languageCode || 'en';
  const lang = locale.split('-')[0];
  return lang === 'fr' ? 'fr' : 'en';
}

const TranslationContext = createContext(null);

export function TranslationProvider({ children }) {
  const [targetLanguage, setTargetLanguageState] = useState('en');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const deviceLang = getDeviceLang();
    AsyncStorage.multiGet([LANGUAGE_STORAGE_KEY, DEVICE_LOCALE_AT_SAVE_KEY]).then(([[, stored], [, storedDeviceLocale]]) => {
      // Si la langue du téléphone a changé depuis la dernière ouverture, on suit le téléphone
      if (storedDeviceLocale != null && storedDeviceLocale !== deviceLang) {
        setTargetLanguageState(deviceLang);
        AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, deviceLang);
        AsyncStorage.setItem(DEVICE_LOCALE_AT_SAVE_KEY, deviceLang);
      } else if (stored) {
        setTargetLanguageState(stored);
      } else {
        setTargetLanguageState(deviceLang);
        AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, deviceLang);
        AsyncStorage.setItem(DEVICE_LOCALE_AT_SAVE_KEY, deviceLang);
      }
      setLoaded(true);
    });
  }, []);

  const setTargetLanguage = useCallback((lang) => {
    const deviceLang = getDeviceLang();
    setTargetLanguageState(lang);
    AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    AsyncStorage.setItem(DEVICE_LOCALE_AT_SAVE_KEY, deviceLang);
  }, []);

  const defaultLang = useMemo(() => {
    const locale = Localization.getLocales?.()?.[0]?.languageCode || 'en';
    return locale.split('-')[0];
  }, []);

  const value = useMemo(
    () => ({
      targetLanguage,
      setTargetLanguage,
      changeTargetLanguage: setTargetLanguage,
      defaultLang,
      loaded,
    }),
    [targetLanguage, setTargetLanguage, defaultLang, loaded]
  );

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const ctx = useContext(TranslationContext);
  if (!ctx) throw new Error('useTranslation must be used within TranslationProvider');
  return ctx;
}
