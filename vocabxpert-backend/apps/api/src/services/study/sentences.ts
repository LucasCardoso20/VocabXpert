import { canonicalLanguageCode, writesWithoutSpaces } from "../../lib/languages.js";

const WORD_CHAR = /[\p{L}\p{M}\p{N}]/u;

function segmentWords(sentence: string, language: string) {
  const segmenter = new Intl.Segmenter(canonicalLanguageCode(language), {
    granularity: "word",
  });
  return [...segmenter.segment(sentence)];
}

/**
 * Procura a palavra inteira na frase ("he" não conta dentro de "the").
 * As posições valem para a frase em NFC.
 */
export function findWord(sentence: string, word: string, language: string) {
  const text = sentence.normalize("NFC");
  const target = word.trim().normalize("NFC");
  if (!target) return null;

  const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = [...text.matchAll(new RegExp(escaped, "giu"))].map((m) => ({
    start: m.index,
    end: m.index + m[0].length,
  }));

  if (writesWithoutSpaces(language)) {
    const boundaries = new Set([text.length]);
    for (const segment of segmentWords(text, language)) boundaries.add(segment.index);

    return matches.find((m) => boundaries.has(m.start) && boundaries.has(m.end)) ?? null;
  }

  // Em coreano as partículas vêm coladas ao fim da palavra (사과 -> 사과를).
  const allowsSuffix = canonicalLanguageCode(language) === "ko";

  return (
    matches.find(
      (m) =>
        !WORD_CHAR.test(text[m.start - 1] ?? "") &&
        (allowsSuffix || !WORD_CHAR.test(text[m.end] ?? ""))
    ) ?? null
  );
}

export function blankWord(sentence: string, word: string, language: string) {
  const found = findWord(sentence, word, language);
  if (!found) return null;

  const text = sentence.normalize("NFC");
  return `${text.slice(0, found.start)}____${text.slice(found.end)}`;
}

const LONG_PHRASE_BLOCKS = 6;

/** Frase ou trecho comprido salvo no lugar de uma palavra, como os que vêm da leitura. */
export const isLongPhrase = (word: string, language: string) =>
  splitSentence(word, language).length >= LONG_PHRASE_BLOCKS;

/** Divide a frase em blocos para ordenar, com a pontuação junto da palavra vizinha. */
export function splitSentence(sentence: string, language: string): string[] {
  if (!writesWithoutSpaces(language)) {
    return sentence.split(/\s+/).filter(Boolean);
  }

  const tokens: string[] = [];
  let leading = "";

  for (const { segment, isWordLike } of segmentWords(sentence, language)) {
    const text = segment.trim();
    if (!text) continue;

    if (isWordLike) {
      tokens.push(leading + text);
      leading = "";
    } else if (tokens.length > 0) {
      tokens[tokens.length - 1] += text;
    } else {
      leading += text;
    }
  }

  return tokens;
}
