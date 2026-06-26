import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import translationKO from './locales/ko/translation.json';
import translationEN from './locales/en/translation.json';
import translationJA from './locales/ja/translation.json';
import translationZH from './locales/zh/translation.json';
import translationVI from './locales/vi/translation.json';
import translationTH from './locales/th/translation.json';

const resources = {
  ko: { translation: translationKO },
  en: { translation: translationEN },
  ja: { translation: translationJA },
  zh: { translation: translationZH },
  vi: { translation: translationVI },
  th: { translation: translationTH },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    // 언어 감지 옵션 설정
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'narani_lang',
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false, // react는 XSS 방지가 내장되어 있으므로 불필요
    },
  });

export default i18n;
