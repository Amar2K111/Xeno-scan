import { I18n } from 'i18n-js';
import { useMemo } from 'react';
import { translations } from "../../utils/language";

export function useI18n(targetLanguage) {
  const i18n = useMemo(() => {
    try {

      if (!translations || typeof translations !== 'object') {
        console.error('translations object is missing or invalid');
        return null;
      }

      if (!targetLanguage || typeof targetLanguage !== 'string') {
        console.warn('Invalid target language, falling back to default');
      }

      const instance = new I18n(translations);
      
      instance.locale = targetLanguage || 'en'; 
      instance.enableFallback = true;
      instance.defaultLocale = 'en';
      
      const availableLocales = Object.keys(translations);
      if (targetLanguage && !availableLocales.includes(targetLanguage)) {
        console.warn(`Language '${targetLanguage}' not found. Available: ${availableLocales.join(', ')}`);
        
        const baseLanguage = targetLanguage.split('-')[0];
        if (availableLocales.includes(baseLanguage)) {
          instance.locale = baseLanguage;
          console.info(`Using base language '${baseLanguage}' instead`);
        }
      }

      return instance;
      
    } catch (error) {
      console.error('Error creating i18n instance:', error);
      return null;
    }
  }, [targetLanguage]);

  return useMemo(() => {
    if (!i18n) {
      return {
        t: (key, options) => {
          console.warn(`i18n not available, returning key: ${key}`);
          return key;
        },
        locale: targetLanguage || 'en',
        availableLocales: [],
        isReady: false
      };
    }

    return {
      ...i18n,
      t: (key, options) => {
        try {
          return i18n.t(key, options);
        } catch (error) {
          console.error(`Translation error for key '${key}':`, error);
          return key;
        }
      },
      availableLocales: Object.keys(translations || {}),
      isReady: true
    };
  }, [i18n, targetLanguage]);
}