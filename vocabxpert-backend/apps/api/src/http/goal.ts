import { z } from "zod";
import { canonicalLanguageCode } from "../lib/languages.js";
import { removeContactData } from "../utils/removeContactData.js";
import { targetLevelSchema } from "./profile.js";

export const MAX_GOAL_TOPICS = 3;

const freeText = (max: number) =>
  z
    .string()
    .transform((text) => removeContactData(text).slice(0, max))
    .pipe(z.string().min(1));

export const studyFocusSchema = z.enum(["SPEAKING", "LISTENING", "READING", "WRITING", "BALANCED"]);

/** O que a conversa concluiu: muda textos, palavras, exemplos e exercícios. */
export const GoalPlanSchema = z.object({
  summary: freeText(300),
  topics: z
    .array(freeText(40))
    .transform((topics) => [...new Set(topics)].slice(0, MAX_GOAL_TOPICS)),
  focus: studyFocusSchema,
});

export type GoalPlan = z.infer<typeof GoalPlanSchema>;

const languageCode = z.string().trim().min(2).max(10).transform(canonicalLanguageCode);

export const GoalChatBodySchema = z.object({
  nativeLanguage: languageCode,
  targetLanguage: languageCode,
  level: targetLevelSchema,
  messages: z
    .array(z.object({ from: z.enum(["vox", "user"]), text: freeText(500) }))
    .min(1)
    .max(8)
    .refine((messages) => messages.at(-1)?.from === "user"),
});

export type GoalChatInput = z.infer<typeof GoalChatBodySchema>;
