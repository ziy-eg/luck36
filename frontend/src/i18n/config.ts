import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import enTranslation from '../locales/en.json';
import viTranslation from '../locales/vi.json';

const resources = {
  en: { translation: enTranslation },
  vi: { translation: viTranslation }
};

// Get system locale
const systemLanguage = Localization.getLocales()[0]?.languageCode || 'en';
const supportedLanguage = systemLanguage === 'vi' ? 'vi' : 'en';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: supportedLanguage,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    },
    ns: ['translation'],
    defaultNS: 'translation'
  });

export const changeLanguage = async (language: 'en' | 'vi') => {
  await i18n.changeLanguage(language);
  await AsyncStorage.setItem('preferredLanguage', language);
};

export const initializeLanguage = async () => {
  const savedLanguage = await AsyncStorage.getItem('preferredLanguage');
  if (savedLanguage) {
    await i18n.changeLanguage(savedLanguage);
  }
};

export default i18n;
