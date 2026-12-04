import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../locales/en.json';
import vi from '../locales/vi.json';
import ko from '../locales/ko.json';
import zh from '../locales/zh.json';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    vi: { translation: vi },
    ko: { translation: ko },
    zh: { translation: zh },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧', initials: 'EN' },
  { code: 'zh', name: '中文', flag: '🇨🇳', initials: 'CN' },
  { code: 'ko', name: '한국어', flag: '🇰🇷', initials: 'KR' },
  { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳', initials: 'VN' },
];

export default i18n;
