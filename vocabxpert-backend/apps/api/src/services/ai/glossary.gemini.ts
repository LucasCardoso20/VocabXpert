import { z } from "zod";
import { languageNameForPrompt } from "../../lib/languages.js";
import { askGeminiForJson } from "./askGemini.js";

const TIMEOUTS = { timeoutMs: 60000, hedgeMs: 25000 };

/** Abaixo disto a resposta veio incompleta, e vale a pena pedir de novo. */
const MIN_COVERAGE = 0.8;

export type GlossarySentence = { text: string; words: string[] };
export type GlossaryEntry = { word: string; translation: string };
/** Uma posição por frase, com a palavra como no texto, em minúsculas. */
export type GlossaryEntries = Record<string, GlossaryEntry>[];

const ResponseSchema = z.object({
  sentences: z.array(z.object({ id: z.number().int(), words: z.array(z.array(z.string())) })),
});

function buildPrompt(sentences: GlossarySentence[], nativeLanguage: string, language: string) {
  const native = languageNameForPrompt(nativeLanguage);

  return [
    "Return ONLY a valid JSON object. No markdown, no extra text.",
    `A ${native} speaker is reading this text in ${languageNameForPrompt(language)}. Explain every listed word.`,
    "",
    "For each word return an array of 3 strings: [listed word, dictionary form, translation].",
    "- listed word: copied exactly from the list",
    "- dictionary form: without article or infinitive marker; if the word is part of a phrasal verb or fixed expression in that sentence, the whole expression",
    `- translation: what it means IN THAT SENTENCE, in ${native}, 1 to 5 words, in dictionary form`,
    "- do not skip any word, not even names, articles or repeated words",
    "",
    "Sentences, in reading order:",
    JSON.stringify(sentences.map((sentence, id) => ({ id, ...sentence }))),
    "",
    'Output JSON: {"sentences":[{"id":0,"words":[["...","...","..."]]}]}',
  ].join("\n");
}

export function parseGlossary(value: unknown, sentences: GlossarySentence[]): GlossaryEntries {
  const byId = new Map(ResponseSchema.parse(value).sentences.map(({ id, words }) => [id, words]));
  let found = 0;

  const entries = sentences.map(({ words }, id) => {
    const wanted = new Set(words.map((word) => word.toLowerCase()));
    const sentence: Record<string, GlossaryEntry> = {};

    for (const [listed = "", word = "", translation = ""] of byId.get(id) ?? []) {
      const key = listed.trim().toLowerCase();
      if (!wanted.delete(key) || !word.trim() || !translation.trim()) continue;

      sentence[key] = { word: word.trim(), translation: translation.trim() };
      found++;
    }

    return sentence;
  });

  const total = sentences.reduce((sum, { words }) => sum + words.length, 0);
  if (found < total * MIN_COVERAGE) throw new Error(`glossário incompleto: ${found} de ${total}`);

  return entries;
}

export function generateGlossaryViaGemini(
  sentences: GlossarySentence[],
  nativeLanguage: string,
  language: string
) {
  return askGeminiForJson(
    buildPrompt(sentences, nativeLanguage, language),
    (value) => parseGlossary(value, sentences),
    TIMEOUTS
  );
}
