import { z } from "zod";
import { languageNameForPrompt } from "../../lib/languages.js";
import { askGeminiForJson } from "./askGemini.js";
import { goalLines } from "./goalLines.js";

const EnrichSchema = z.object({
  translation: z.string().min(1).max(120),
  examples: z.array(z.string().min(1).max(200)).min(3).max(3),
});

function buildPrompt(input: {
  nativeLanguage: string;
  targetLanguage: string;
  word: string;
  level: string;
  goal?: string | null;
}) {
  return [
    "Return ONLY a valid JSON object. No markdown, no extra text.",
    "You are generating language-learning data.",
    `Native language: ${languageNameForPrompt(input.nativeLanguage)}`,
    `Target language: ${languageNameForPrompt(input.targetLanguage)}`,
    `Level: ${input.level}`,
    `Target word/term: ${JSON.stringify(input.word)}`,
    ...goalLines(input.goal),
    "",
    "Rules:",
    "- translation must be in native language",
    "- examples must be in target language",
    "- exactly 3 examples, natural, short (6-14 words), no numbering, no quotes",
    "- each example must contain the target word/term written exactly as given, not conjugated or inflected (capitalization may differ)",
    "",
    'Output JSON: {"translation":"...","examples":["...","...","..."]}',
  ].join("\n");
}

export async function enrichVocabViaGemini(input: {
  nativeLanguage: string;
  targetLanguage: string;
  word: string;
  level: string;
  goal?: string | null;
}) {
  return askGeminiForJson(buildPrompt(input), (value) => EnrichSchema.parse(value));
}
