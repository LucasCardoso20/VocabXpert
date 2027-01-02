import { z } from "zod";
import { languageNameForPrompt } from "../../lib/languages.js";
import { wordFields } from "../../utils/wordFields.js";
import { askGeminiForJson } from "./askGemini.js";
import { goalLines } from "./goalLines.js";

const MAX_OPTIONS = 3;

const OptionSchema = z.object({
  word: z.string().trim().min(1).max(120),
  hint: z.string().trim().max(80).catch(""),
  examples: z.array(z.string().trim().min(1).max(200)).min(1),
});

export type WordOption = z.infer<typeof OptionSchema>;

type SuggestInput = {
  nativeLanguage: string;
  targetLanguage: string;
  translation: string;
  level: string;
  goal?: string | null;
};

function buildPrompt(input: SuggestInput) {
  const native = languageNameForPrompt(input.nativeLanguage);
  const target = languageNameForPrompt(input.targetLanguage);

  return [
    "Return ONLY a valid JSON object. No markdown, no extra text.",
    "You are generating language-learning data.",
    `The learner speaks ${native} and wants to know how to say something in ${target}.`,
    `Level: ${input.level}`,
    `Term in ${native}: ${JSON.stringify(input.translation)}`,
    ...goalLines(input.goal),
    "",
    "Rules:",
    `- word: the most natural ${target} equivalent, in dictionary form, without article or infinitive marker, unless the term itself is a phrase`,
    "- tolerate missing accents and small typos in the term",
    `- return 1 option, or up to ${MAX_OPTIONS} only when the term has clearly different meanings that need different words; do not list synonyms; most common first`,
    `- hint: 1 to 4 words in ${native} telling this meaning apart from the others`,
    `- examples: exactly 3 per option, in ${target}, natural, short (6-14 words), no numbering, no quotes`,
    "- each example must use that meaning and contain the word written exactly as given, not conjugated or inflected (capitalization may differ)",
    "- if the term means nothing, return an empty options array",
    "",
    'Output JSON: {"options":[{"word":"...","hint":"...","examples":["...","...","..."]}]}',
  ].join("\n");
}

/** Uma opção malformada é descartada sem perder as outras. */
export function parseWordOptions(value: unknown): WordOption[] {
  const { options } = z.object({ options: z.array(z.unknown()) }).parse(value);
  const seen = new Set<string>();
  const valid: WordOption[] = [];

  for (const item of options) {
    const parsed = OptionSchema.safeParse(item);
    if (!parsed.success) continue;

    const { word, wordNormalized } = wordFields(parsed.data.word);
    if (seen.has(wordNormalized)) continue;

    seen.add(wordNormalized);
    valid.push({ ...parsed.data, word, examples: parsed.data.examples.slice(0, 3) });
  }

  if (options.length > 0 && valid.length === 0) throw new Error("AI_INVALID_OPTIONS");

  return valid.slice(0, MAX_OPTIONS);
}

export async function suggestWordsViaGemini(input: SuggestInput) {
  return askGeminiForJson(buildPrompt(input), parseWordOptions);
}
