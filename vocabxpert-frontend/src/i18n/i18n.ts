import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import { appStorage } from '../storage/appStorage';
import en from './locales/en.json';
import pt from './locales/pt.json';

/** Para oferecer a interface em mais um idioma, basta incluir o arquivo dele aqui. */
const APP_LANGUAGES = {
  en: { translation: en, dateLocale: 'en-US' },
  pt: { translation: pt, dateLocale: 'pt-BR' },
};

type AppLanguage = keyof typeof APP_LANGUAGES;

const DEFAULT_LANGUAGE: AppLanguage = 'en';
const APP_LANGUAGE_KEY = 'app-language';

/** Idiomas sem tradução da interface usam o inglês. */
function toAppLanguage(code: string | null | undefined): AppLanguage {
  return code && Object.hasOwn(APP_LANGUAGES, code)
    ? (code as AppLanguage)
    : DEFAULT_LANGUAGE;
}

void i18n.use(initReactI18next).init({
  resources: APP_LANGUAGES,
  // Até a pessoa escolher o idioma nativo, vale o idioma do aparelho.
  lng: toAppLanguage(Localization.getLocales()[0]?.languageCode),
  fallbackLng: DEFAULT_LANGUAGE,
  debug: __DEV__,
  interpolation: {
    escapeValue: false, // React já escapa os valores por padrão
  },
});

/** Mostra a interface no idioma nativo e guarda a escolha para a próxima abertura. */
export async function setAppLanguage(nativeLanguage: string): Promise<void> {
  const language = toAppLanguage(nativeLanguage);

  if (language !== i18n.language) {
    await i18n.changeLanguage(language);
  }

  await appStorage.setItem(APP_LANGUAGE_KEY, language).catch(() => undefined);
}

/** Aplica o idioma guardado antes de o perfil chegar do servidor. */
export async function restoreAppLanguage(): Promise<void> {
  const saved = await appStorage.getItem(APP_LANGUAGE_KEY).catch(() => null);

  if (saved) {
    await i18n.changeLanguage(toAppLanguage(saved));
  }
}

/** Formato de data do idioma em que a interface está. */
export function getDateLocale(): string {
  return APP_LANGUAGES[toAppLanguage(i18n.language)].dateLocale;
}

export default i18n;
