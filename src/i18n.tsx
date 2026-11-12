import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import deJSON from "./locales/de.json";
import enJSON from "./locales/en.json";
import esJSON from "./locales/es.json";
import frJSON from "./locales/fr.json";
import hiJSON from "./locales/hi.json";
import itJSON from "./locales/it.json";
import ptJSON from "./locales/pt.json";
import roJSON from "./locales/ro.json";
import ruJSON from "./locales/ru.json";
import ukJSON from "./locales/uk.json";
import urJSON from "./locales/ur.json";
import zhJSON from "./locales/zh.json";

const resources = {
  de: { translation: deJSON },
  en: { translation: enJSON },
  es: { translation: esJSON },
  fr: { translation: frJSON },
  hi: { translation: hiJSON },
  it: { translation: itJSON },
  pt: { translation: ptJSON },
  ro: { translation: roJSON },
  ru: { translation: ruJSON },
  uk: { translation: ukJSON },
  ur: { translation: urJSON },
  zh: { translation: zhJSON },
};

i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v3',
    resources,
    lng: "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
  } as any);

export default i18n;
