import { z } from "zod";
import { languageNameForPrompt } from "../../lib/languages.js";
import { askGeminiForJson } from "./askGemini.js";

const WordInContextSchema = z.object({
  word: z.string().trim().min(1).max(80),
  translation: z.string().trim().min(1).max(120),
  examples: z.array(z.string().trim().min(1).max(200)).min(1),
});

type WordInContextInput = {
  nativeLanguage: string;
  targetLanguage: string;
  level: string;
  word: string;
  sentence: string;
};

function buildPrompt(input: WordInContextInput) {
  const native = languageNameForPrompt(input.nativeLanguage);
  const target = languageNameForPrompt(input.targetLanguage);

  return [
    "Return ONLY a valid JSON object. No markdown, no extra text.",
    `A ${native} speaker is reading a text in ${target} and tapped a word to see its meaning.`,
    `Level: ${input.level}`,
    `Sentence: ${JSON.stringify(input.sentence)}`,
    `Tapped word: ${JSON.stringify(input.word)}`,
    "",
    "Rules:",
    "- word: the tapped word in dictionary form, without article or infinitive marker; if it is part of a phrasal verb or fixed expression in this sentence, the whole expression",
    `- translation: what it means IN THIS SENTENCE, in ${native}, 1 to 5 words, in dictionary form`,
    `- examples: exactly 3 new sentences in ${target}, natural, short (6-14 words), with that same meaning`,
    '- each example must contain "word" written exactly as you returned it, not conjugated or inflected (capitalization may differ)',
    "",
    'Output JSON: {"word":"...","translation":"...","examples":["...","...","..."]}',
  ].join("\n");
}

/** Significado da palavra na frase em que ela aparece, já no formato para salvar numa lista. */
export async function explainWordViaGemini(input: WordInContextInput) {
  const result = await askGeminiForJson(buildPrompt(input), (value) =>
    WordInContextSchema.parse(value)
  );
  return { ...result, examples: result.examples.slice(0, 3) };
}
