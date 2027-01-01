import { z } from "zod";
import { languageNameForPrompt } from "../../lib/languages.js";
import { findWord } from "../study/sentences.js";
import { callGeminiWithResilience } from "./geminiClient.js";

export type MisuseWord = {
  word: string;
  translation: string | null;
  examples: string[];
};

const SENTENCES_PER_WORD = 4;

const ResponseSchema = z.array(
  z.object({
    id: z.number().int(),
    sentences: z.array(z.object({ reason: z.string(), sentence: z.string() })),
  })
);

export function buildMisusesPrompt(words: MisuseWord[], language: string, level: string) {
  return [
    "You write wrong options for a language-learning quiz. Return ONLY a valid JSON array.",
    `The learner sees several sentences in ${languageNameForPrompt(language)}, all containing the same word, and must find the only one that uses it correctly.`,
    `Learner level: ${level}`,
    "",
    `For each word below, write ${SENTENCES_PER_WORD} sentences that use the word INCORRECTLY.`,
    "",
    "Rules:",
    "- Each sentence must contain the word written exactly as given, not conjugated or inflected (capitalization may differ).",
    "- The mistake must be the word itself: its meaning does not fit the sentence, as if the learner had confused it with another word.",
    "- Any fluent speaker must agree that the word is wrong there, under EVERY meaning the word has, including informal and figurative ones.",
    '- A sentence that is merely false, strange or unlikely still uses the word correctly, so it is not acceptable. For "cold", "The sun is cold." is not acceptable; "She cold the door before leaving." is.',
    "- Everything else in the sentence must be natural and correct, with vocabulary suited to the learner level.",
    "- Match the length, tone and punctuation of the correct examples, so that the wrong sentences do not stand out.",
    "- Do not reuse or lightly edit the correct examples.",
    '- "reason": in a few words, why the word is wrong under every meaning. If you cannot justify it, write another sentence.',
    "",
    "Words:",
    JSON.stringify(
      words.map((w, id) => ({
        id,
        word: w.word,
        translation: w.translation,
        correctExamples: w.examples.slice(0, 3),
      }))
    ),
    "",
    'Output JSON: [{"id":0,"sentences":[{"reason":"...","sentence":"..."}]}]',
  ].join("\n");
}

/** Devolve as frases de cada palavra, na ordem de `words`. Só ficam as que contêm a palavra. */
export function parseMisuses(text: string, words: MisuseWord[], language: string): string[][] {
  const json = text.slice(text.indexOf("["), text.lastIndexOf("]") + 1);
  const byId = new Map(ResponseSchema.parse(JSON.parse(json)).map((r) => [r.id, r.sentences]));

  return words.map(({ word, examples }, id) => {
    const seen = new Set(examples.map((e) => e.trim().toLowerCase()));

    return (byId.get(id) ?? [])
      .map(({ sentence }) => sentence.trim())
      .filter((sentence) => {
        const key = sentence.toLowerCase();
        if (seen.has(key) || !findWord(sentence, word, language)) return false;
        seen.add(key);
        return true;
      });
  });
}

/** Null quando a IA não respondeu. */
export async function generateMisusesViaGemini(
  words: MisuseWord[],
  language: string,
  level: string
) {
  const { data } = await callGeminiWithResilience(
    buildMisusesPrompt(words, language, level),
    (text) => parseMisuses(text, words, language),
    { task: "generateMisuses", words: words.length },
    { responseMimeType: "application/json" }
  );
  return data;
}
