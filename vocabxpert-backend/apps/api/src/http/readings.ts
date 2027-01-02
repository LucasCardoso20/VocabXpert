import { z } from "zod";
import { targetLevelSchema } from "./profile.js";

export const CreateReadingBodySchema = z.object({
  // Sem interesse, o servidor escolhe o que tem menos textos.
  interest: z.string().trim().min(1).max(80).optional(),
});

export const ExplainWordBodySchema = z.object({
  word: z.string().trim().min(1).max(80),
  sentence: z.string().trim().min(1).max(1000),
});

export const ReadingSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  interest: z.string(),
  level: targetLevelSchema,
  preview: z.string(),
});

export const ReadingListResponseSchema = z.object({
  interests: z.array(z.string()),
  items: z.array(ReadingSummarySchema),
});

export const ReadingDetailSchema = z.object({
  id: z.string(),
  title: z.string(),
  interest: z.string(),
  level: targetLevelSchema,
  speechLocale: z.string(),
  paragraphs: z.array(
    z.array(
      z.object({
        text: z.string(),
        tokens: z.array(z.object({ text: z.string(), isWord: z.boolean() })),
      })
    )
  ),
  questions: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()),
      correctIndex: z.number().int().min(0),
    })
  ),
});

export const ExplainWordResponseSchema = z.object({
  word: z.string(),
  translation: z.string(),
  examples: z.array(z.string()),
  // Listas do idioma ativo em que a palavra já está.
  savedIn: z.array(z.object({ id: z.string(), name: z.string(), isDefault: z.boolean() })),
});
