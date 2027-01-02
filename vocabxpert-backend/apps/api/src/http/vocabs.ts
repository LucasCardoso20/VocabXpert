import { z } from "zod";

export const CreateVocabBodySchema = z.object({
  listId: z.string().uuid(),
  word: z.string().min(1),
  translation: z.string().optional(),
  examples: z.array(z.string().min(1)).max(5).optional(),
  // Frase em que a palavra foi encontrada, na tela de leitura. Com ela e a tradução,
  // a palavra é salva na hora, e a IA completa os exemplos depois.
  sentence: z.string().trim().min(1).max(1000).optional(),
});

// Só os campos enviados são alterados. "examples" substitui a lista inteira.
export const UpdateVocabBodySchema = z
  .object({
    listId: z.string().uuid(),
    word: z.string().trim().min(1),
    translation: z.string().trim().nullable(),
    examples: z.array(z.string().trim().min(1)).max(20),
    learned: z.boolean(),
  })
  .partial();

export const VocabNoteSchema = z.object({
  id: z.string().uuid(),
  text: z.string(),
  createdAt: z.string().or(z.date()),
});

export const VocabExampleSchema = z.object({
  id: z.string().uuid(),
  text: z.string(),
});

export const VocabDetailSchema = z.object({
  id: z.string().uuid(),
  word: z.string(),
  translation: z.string().nullable(),
  listId: z.string().uuid(),
  learnedAt: z.date().nullable(),
  examples: z.array(VocabExampleSchema),
  notes: z.array(VocabNoteSchema),
});

export const CreateVocabResponseSchema = VocabDetailSchema.pick({
  id: true,
  word: true,
  translation: true,
  listId: true,
}).extend({
  examples: z.array(VocabExampleSchema),
  notes: z.array(VocabNoteSchema),
});

export const VocabListItemSchema = z.object({
  id: z.string().uuid(),
  word: z.string(),
  translation: z.string().nullable(),
  createdAt: z.coerce.date(), // ou z.string(), dependendo do que você retorna
  examples: z.array(VocabExampleSchema),
});

// Usado para criar e para editar uma nota.
export const NoteBodySchema = z.object({
  text: z.string().trim().min(1).max(500),
});

export const PreviewVocabBodySchema = z.object({
  word: z.string().min(1),
});

export const PreviewVocabResponseSchema = z.object({
  translation: z.string().nullable(),
  examples: z.array(z.string()).default([]),
});

export const PreviewFromTranslationBodySchema = z.object({
  translation: z.string().trim().min(1).max(120),
});
