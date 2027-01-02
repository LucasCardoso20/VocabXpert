import { z } from "zod";
import { languageNameForPrompt } from "../../lib/languages.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

const EnrichSchema = z.object({
  translation: z.string().min(1).max(120),
  examples: z.array(z.string().min(1).max(200)).min(3).max(3),
});

function extractJson(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) throw new Error("AI_NO_JSON");
  return text.slice(start, end + 1);
}

async function withTimeout<T>(p: Promise<T>, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, rej) => {
    timer = setTimeout(() => rej(new Error("AI_TIMEOUT")), ms);
  });

  return await Promise.race([p, timeout]).finally(() => clearTimeout(timer));
}

function buildPrompt(input: {
  nativeLanguage: string;
  targetLanguage: string;
  word: string;
  level: string;
}) {
  return [
    "Return ONLY a valid JSON object. No markdown, no extra text.",
    "You are generating language-learning data.",
    `Native language: ${languageNameForPrompt(input.nativeLanguage)}`,
    `Target language: ${languageNameForPrompt(input.targetLanguage)}`,
    `Level: ${input.level}`,
    `Target word/term: ${JSON.stringify(input.word)}`,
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

/** Envia o prompt à IA e devolve o JSON da resposta, ainda sem validar o formato. */
export async function askGeminiForJson(prompt: string, timeoutMs = 12000): Promise<unknown> {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL; // gemini-2.5-flash
  if (!apiKey) throw new Error("MISSING_GEMINI_API_KEY");
  if (!modelName) throw new Error("MISSING_GEMINI_MODEL");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });

  const result = await withTimeout(model.generateContent(prompt), timeoutMs);
  const text = result.response.text().trim();

  return JSON.parse(extractJson(text));
}

export async function enrichVocabViaGemini(input: {
  nativeLanguage: string;
  targetLanguage: string;
  word: string;
  level: string;
}) {
  return EnrichSchema.parse(await askGeminiForJson(buildPrompt(input)));
}
