type LanguageInfo = {
  /** Outras formas já gravadas no banco ou enviadas por versões antigas do app. */
  aliases: string[];
  speechLocale: string;
  /** Nome usado nos prompts da IA. Um código solto como "it" ou "de" é ambíguo. */
  promptName: string;
};

const LANGUAGES: Record<string, LanguageInfo> = {
  en: {
    aliases: ["english", "ingles"],
    speechLocale: "en-US",
    promptName: "English",
  },
  pt: {
    aliases: ["portuguese", "portugues"],
    speechLocale: "pt-BR",
    promptName: "Brazilian Portuguese",
  },
  es: {
    aliases: ["spanish", "espanhol"],
    speechLocale: "es-ES",
    promptName: "Spanish",
  },
  fr: {
    aliases: ["french", "frances"],
    speechLocale: "fr-FR",
    promptName: "French",
  },
  de: {
    aliases: ["german", "alemao"],
    speechLocale: "de-DE",
    promptName: "German",
  },
  it: {
    aliases: ["italian", "italiano"],
    speechLocale: "it-IT",
    promptName: "Italian",
  },
  ja: {
    aliases: ["jp", "japanese", "japones"],
    speechLocale: "ja-JP",
    promptName: "Japanese",
  },
  ko: {
    aliases: ["kr", "korean", "coreano"],
    speechLocale: "ko-KR",
    promptName: "Korean",
  },
  zh: {
    aliases: ["cn", "chinese", "chines"],
    speechLocale: "zh-CN",
    promptName: "Mandarin Chinese (Simplified characters)",
  },
};

/**
 * O cadastro inicial gravava "jp" e "cn", e o resto do app usa "ja" e "zh".
 * Normalizar na leitura faz os registros antigos funcionarem sem alterar o banco.
 */
export function canonicalLanguageCode(value: string): string {
  const key = value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");

  if (Object.hasOwn(LANGUAGES, key)) return key;

  const match = Object.entries(LANGUAGES).find(([, info]) =>
    info.aliases.includes(key)
  );

  return match?.[0] ?? key;
}

/** Todas as formas em que o mesmo idioma pode estar gravado no banco. */
export function languageCodeVariants(value: string): string[] {
  const code = canonicalLanguageCode(value);
  return [code, ...(LANGUAGES[code]?.aliases ?? [])];
}

export function speechLocaleFor(value: string): string | undefined {
  return LANGUAGES[canonicalLanguageCode(value)]?.speechLocale;
}

export function languageNameForPrompt(value: string): string {
  return LANGUAGES[canonicalLanguageCode(value)]?.promptName ?? value;
}

/** Japonês e chinês não separam as palavras com espaços. */
export function writesWithoutSpaces(value: string): boolean {
  return ["ja", "zh"].includes(canonicalLanguageCode(value));
}
