import { canonicalLanguageCode } from "../../lib/languages.js";

export type TextToken = { text: string; isWord: boolean };
export type TextSentence = { text: string; tokens: TextToken[] };

/**
 * Separa o parágrafo em frases e palavras, para o app saber o que foi tocado.
 * Fica no servidor porque o celular não tem Intl.Segmenter, e japonês e chinês
 * não usam espaços. Juntar todos os tokens devolve o parágrafo original.
 */
export function segmentText(paragraph: string, language: string): TextSentence[] {
  const locale = canonicalLanguageCode(language);
  const sentences = new Intl.Segmenter(locale, { granularity: "sentence" });
  const words = new Intl.Segmenter(locale, { granularity: "word" });

  return [...sentences.segment(paragraph)].map(({ segment: sentence }) => {
    const tokens: TextToken[] = [];

    for (const { segment, isWordLike } of words.segment(sentence)) {
      const isWord = Boolean(isWordLike) && /\p{L}/u.test(segment);
      const last = tokens.at(-1);

      if (last && !last.isWord && !isWord) last.text += segment;
      else tokens.push({ text: segment, isWord });
    }

    return { text: sentence.trim(), tokens };
  });
}
