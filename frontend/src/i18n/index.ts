import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ms from './locales/ms.json';
import en from './locales/en.json';
import id from './locales/id.json';
import th from './locales/th.json';

i18n.use(initReactI18next).init({
  resources: {
    ms: { translation: ms },
    en: { translation: en },
    id: { translation: id },
    th: { translation: th },
  },
  lng: 'ms',
  fallbackLng: 'ms',
  interpolation: {
    escapeValue: false,
  },
});
