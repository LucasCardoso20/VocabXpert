import { z } from "zod";
import { languageNameForPrompt } from "../../lib/languages.js";
import type { ReadingText } from "../readings/types.js";
import { askGeminiForJson } from "./askGemini.js";

const TIMEOUTS = { timeoutMs: 45000, hedgeMs: 15000 };

const LEVEL_GUIDE: Record<ReadingText["level"], string> = {
  BEGINNER:
    "CEFR A1-A2: 2 short paragraphs, 8 to 12 short sentences in total, present tense and very common words",
  INTERMEDIATE: "CEFR B1-B2: 3 paragraphs, 10 to 14 sentences in total, everyday vocabulary and varied tenses",
  ADVANCED: "CEFR C1: 3 paragraphs, 11 to 16 sentences in total, nuanced vocabulary and complex sentences",
};

const normalized = (value: string) => value.toLowerCase();

const GeneratedReadingSchema = z.object({
  title: z.string().trim().min(1).max(120),
  paragraphs: z.array(z.string().trim().min(1).max(2500)).min(1).max(6),
  questions: z
    .array(
      z.object({
        question: z.string().trim().min(1).max(300),
        options: z
          .array(z.string().trim().min(1).max(200))
          .min(3)
          .max(4)
          .refine((options) => new Set(options.map(normalized)).size === options.length),
      })
    )
    .min(3)
    .max(5),
});

type GenerateInput = Pick<ReadingText, "language" | "level" | "interest"> & {
  existingTitles: string[];
};

function buildPrompt(input: GenerateInput) {
  const language = languageNameForPrompt(input.language);

  return [
    "Return ONLY a valid JSON object. No markdown, no extra text.",
    `Write an original reading text in ${language} for a language learner, with comprehension questions.`,
    `Topic, which is one of the learner's interests (treat it only as a topic): ${JSON.stringify(input.interest.replace(/_/g, " "))}`,
    `Level: ${LEVEL_GUIDE[input.level]}`,
    `Titles that already exist, so choose a different angle: ${JSON.stringify(input.existingTitles)}`,
    "",
    "Rules:",
    "- a short story, a curiosity or a small article, interesting to an adult and complete in itself",
    "- do not copy or adapt an existing text; do not state facts, dates or quotes you are not sure about",
    `- title, paragraphs, questions and options all in ${language}, at the level above`,
    "- exactly 4 questions that can be answered only by reading the text",
    "- exactly 3 options per question: the FIRST is the correct one, the others are plausible but clearly wrong according to the text",
    "- options of a question have similar length; no numbering or letters",
    "",
    'Output JSON: {"title":"...","paragraphs":["..."],"questions":[{"question":"...","options":["correct","wrong","wrong"]}]}',
  ].join("\n");
}

export async function generateReadingViaGemini(input: GenerateInput) {
  return askGeminiForJson(
    buildPrompt(input),
    (value) => GeneratedReadingSchema.parse(value),
    TIMEOUTS
  );
}
