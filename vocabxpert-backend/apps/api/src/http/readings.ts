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

export const TranslateExcerptBodySchema = z.object({
  excerpt: z.string().trim().min(1).max(500),
  sentence: z.string().trim().min(1).max(1000),
});

export const FinishReadingBodySchema = z
  .object({ score: z.number().int().min(0), total: z.number().int().min(1).max(20) })
  .refine(({ score, total }) => score <= total);

export const ReadingSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  interest: z.string(),
  level: targetLevelSchema,
  preview: z.string(),
  isRead: z.boolean(),
});

export const ReadingListResponseSchema = z.object({
  interests: z.array(z.string()),
  items: z.array(ReadingSummarySchema),
  // Interesses dos textos que a IA está escrevendo agora.
  creating: z.array(z.string()),
  failure: z.string().nullable(),
});

const SavedInSchema = z.array(
  z.object({ id: z.string(), name: z.string(), isDefault: z.boolean() })
);

/** Significados por posição no texto: "parágrafo-frase-token". */
const GlossarySchema = z.record(
  z.object({ word: z.string(), translation: z.string(), savedIn: SavedInSchema })
);

const SentenceTranslationSchema = z.object({ translation: z.string(), savedIn: SavedInSchema });

/** Tradução das frases, na mesma divisão de parágrafos do texto. */
const TranslationsSchema = z.array(z.array(SentenceTranslationSchema));

export const TranslateExcerptResponseSchema = SentenceTranslationSchema;

export const GlossaryResponseSchema = z.object({
  glossary: GlossarySchema.nullable(),
  translations: TranslationsSchema.nullable(),
  preparing: z.boolean(),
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
  glossary: GlossarySchema.nullable(),
  translations: TranslationsSchema.nullable(),
});

export const ExplainWordResponseSchema = z.object({
  word: z.string(),
  translation: z.string(),
  examples: z.array(z.string()),
  // Listas do idioma ativo em que a palavra já está.
  savedIn: SavedInSchema,
});
