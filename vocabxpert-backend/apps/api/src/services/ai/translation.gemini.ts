import { z } from "zod";
import { languageNameForPrompt } from "../../lib/languages.js";
import { askGeminiForJson } from "./askGemini.js";

const TIMEOUTS = { timeoutMs: 45000, hedgeMs: 15000 };

const TranslationSchema = z.string().trim().min(1).max(1500);
const SentencesSchema = z.object({
  sentences: z.array(z.object({ id: z.number().int(), translation: TranslationSchema })),
});
const ExcerptSchema = z.object({ translation: TranslationSchema });

/** Uma tradução por frase, na ordem do texto. Recusa a resposta se faltar alguma. */
export function parseTranslations(value: unknown, count: number): string[] {
  const byId = new Map(
    SentencesSchema.parse(value).sentences.map(({ id, translation }) => [id, translation])
  );

  return Array.from({ length: count }, (_, id) => {
    const translation = byId.get(id);
    if (!translation) throw new Error(`falta a tradução da frase ${id} de ${count}`);
    return translation;
  });
}

export function translateSentencesViaGemini(
  sentences: string[],
  nativeLanguage: string,
  language: string
) {
  const native = languageNameForPrompt(nativeLanguage);
  const prompt = [
    "Return ONLY a valid JSON object. No markdown, no extra text.",
    `A ${native} speaker is reading this text in ${languageNameForPrompt(language)}. Translate every sentence into ${native}.`,
    "Use the whole text as context, sound natural and stay close to the original. Never merge, split or skip sentences.",
    "",
    "Sentences, in reading order:",
    JSON.stringify(sentences.map((text, id) => ({ id, text }))),
    "",
    'Output JSON: {"sentences":[{"id":0,"translation":"..."}]}',
  ].join("\n");

  return askGeminiForJson(prompt, (value) => parseTranslations(value, sentences.length), TIMEOUTS);
}

export async function translateExcerptViaGemini(input: {
  excerpt: string;
  sentence: string;
  nativeLanguage: string;
  language: string;
}) {
  const native = languageNameForPrompt(input.nativeLanguage);
  const prompt = [
    "Return ONLY a valid JSON object. No markdown, no extra text.",
    `A ${native} speaker is reading a text in ${languageNameForPrompt(input.language)} and selected an excerpt.`,
    `Sentence: ${JSON.stringify(input.sentence)}`,
    `Selected excerpt: ${JSON.stringify(input.excerpt)}`,
    `Translate ONLY the excerpt into ${native}, with the meaning it has in this sentence. Natural wording, no explanations.`,
    "",
    'Output JSON: {"translation":"..."}',
  ].join("\n");

  const { translation } = await askGeminiForJson(prompt, (value) => ExcerptSchema.parse(value));
  return translation;
}
