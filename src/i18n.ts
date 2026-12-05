import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';

import { config } from './lib/lguConfig';

// Only languages that have translation files in public/locales. Filipino is
// offered once the language picker is switched on (features.languageSwitcher).
const supportedLngs = config.features.languageSwitcher ? ['en', 'fil'] : ['en'];

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs,
    // "en-US" -> "en": never request files for regional variants we don't have
    load: 'languageOnly',
    nonExplicitSupportedLngs: true,
    debug: false,
    defaultNS: 'common',
    ns: ['common'],

    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },

    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },

    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
  });

export default i18n;
