import type { FastifyPluginAsync } from "fastify";
import { prisma } from "@vocabxpert/db";
import {
  CreateVocabBodySchema,
  CreateVocabResponseSchema,
  NoteBodySchema,
  PreviewFromTranslationBodySchema,
  PreviewVocabBodySchema,
  PreviewVocabResponseSchema,
  UpdateVocabBodySchema,
  VocabDetailSchema,
} from "../http/vocabs.js";
import { enrichVocabViaGemini } from "../services/ai/enrichVocab.gemini.js";
import { suggestWordsViaGemini } from "../services/ai/suggestWords.gemini.js";
import { addExamplesLater } from "../services/vocab/addExamplesLater.js";
import { findWord, isLongPhrase } from "../services/study/sentences.js";
import { wordFields } from "../utils/wordFields.js";
import { getActiveLearningLanguage } from "../lib/active-learning-language.js";

/** Frase longa demais não serve de exemplo. */
const MAX_SENTENCE_EXAMPLE = 200;

export const vocabsRoutes: FastifyPluginAsync = async (app) => {
  // POST /vocabs (manual, sem IA)

  function isPrismaP2002(e: unknown): e is { code: "P2002"; meta?: unknown } {
    return typeof e === "object" && e !== null && (e as any).code === "P2002";
  }

app.post("/vocabs", async (req, reply) => {
  const body = CreateVocabBodySchema.parse(req.body);

  const activeLanguage = await getActiveLearningLanguage(req.userId);

  if (!activeLanguage) {
    return reply.code(409).send({
      ok: false,
      error: "NO_ACTIVE_LEARNING_LANGUAGE",
    });
  }

  const list = await prisma.vocabList.findFirst({
    where: { id: body.listId, userId: req.userId, learningLanguageId: activeLanguage.id },
    select: { id: true },
  });
  if (!list) return reply.status(404).send({ ok: false, error: "LIST_NOT_FOUND" });

  const user = await prisma.user.findUnique({
    where: { id: req.userId  },
    select: { nativeLanguage: true },
  });
  if (!user) return reply.status(404).send({ ok: false, error: "USER_NOT_FOUND" });

  const { word, wordNormalized } = wordFields(body.word);

  try {
    const manualTranslation = body.translation?.trim() || null;
    const manualExamples = (body.examples ?? []).map((t) => t.trim()).filter(Boolean).slice(0, 5);
    const sentence = manualTranslation && manualExamples.length === 0 ? body.sentence : undefined;

    if (
      sentence &&
      sentence !== word &&
      sentence.length <= MAX_SENTENCE_EXAMPLE &&
      findWord(sentence, word, activeLanguage.language)
    ) {
      manualExamples.push(sentence);
    }

    let aiTranslation: string | null = null;
    let aiExamples: string[] = [];

    // A IA só completa o que falta.
    if (!sentence && (!manualTranslation || manualExamples.length === 0)) {
      try {
        const enriched = await enrichVocabViaGemini({
          nativeLanguage: user.nativeLanguage,
          targetLanguage: activeLanguage.language,
          level: activeLanguage.level,
          goal: activeLanguage.goal,
          word,
        });
        aiTranslation = enriched.translation ?? null;
        aiExamples = (enriched.examples ?? []).map((t) => t.trim()).filter(Boolean).slice(0, 3);
      } catch {
        // fallback silencioso: não quebra criação
      }
    }

    const finalTranslation = manualTranslation || aiTranslation || null;
    const finalExamples = manualExamples.length > 0 ? manualExamples : aiExamples;

    const vocab = await prisma.vocab.create({
      data: {
        userId: req.userId,
        listId: body.listId,
        word,
        wordNormalized,
        translation: finalTranslation,
        examples: finalExamples.length
          ? { create: finalExamples.map((text) => ({ text })) }
          : undefined,
      },
      include: {
        examples: { select: { id: true, vocabId: true, text: true } },
        notes: { select: { id: true, vocabId: true, text: true, createdAt: true, updatedAt: true } },
      },
    });

    // Uma frase longa já é o próprio exemplo.
    if (sentence && !isLongPhrase(word, activeLanguage.language)) {
      addExamplesLater({
        vocabId: vocab.id,
        word,
        sentence,
        nativeLanguage: user.nativeLanguage,
        targetLanguage: activeLanguage.language,
        level: activeLanguage.level,
      });
    }

    return vocab;
  } catch (e: any) {
    if (isPrismaP2002(e)) {
      return reply.status(409).send({
        ok: false,
        error: "VOCAB_ALREADY_EXISTS",
        fields: ["listId", "wordNormalized"],
      });
    }
    throw e;
  }
});

  // GET /vocabs/:vocabId
  app.get("/vocabs/:vocabId", async (req, reply) => {
    const { vocabId } = req.params as { vocabId: string };

    const activeLanguage = await getActiveLearningLanguage(req.userId);

    if (!activeLanguage) {
      return reply.code(409).send({
        ok: false,
        error: "NO_ACTIVE_LEARNING_LANGUAGE",
      });
    }

    const vocab = await prisma.vocab.findFirst({
      where: { id: vocabId, userId: req.userId },
      include: {
        examples: { select: { id: true, text: true } },
        notes: { select: { id: true, text: true, createdAt: true }, orderBy: { createdAt: "desc" } },
      },
    });

    if (!vocab) {
      return reply.status(404).send({ ok: false, error: "VOCAB_NOT_FOUND" });
    }

    const list = await prisma.vocabList.findFirst({
      where: {
        id: vocab.listId,
        userId: req.userId,
        learningLanguageId: activeLanguage.id,
      },
      select: {
        id: true,
      },
    });

    if (!list) {
      // A palavra existe, mas pertence a outro idioma ativo/contexto.
      // Retornamos 404 para não expor dados de outro contexto.
      return reply.status(404).send({
        ok: false,
        error: "VOCAB_NOT_FOUND",
      });
    }

    const { word, wordNormalized } = wordFields(vocab.word);

    return VocabDetailSchema.parse({
      id: vocab.id,
      word,
      wordNormalized,
      translation: vocab.translation,
      listId: vocab.listId,
      learnedAt: vocab.learnedAt,
      examples: vocab.examples,
      notes: vocab.notes,
    });
  });

  // PATCH /vocabs/:vocabId (editar palavra, tradução, exemplos, mudar de lista ou marcar como aprendida)
  // O progresso das revisões é mantido.
  app.patch("/vocabs/:vocabId", async (req, reply) => {
    const { vocabId } = req.params as { vocabId: string };

    const parsed = UpdateVocabBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({ ok: false, error: "INVALID_BODY", issues: parsed.error.issues });
    }
    const body = parsed.data;

    const activeLanguage = await getActiveLearningLanguage(req.userId);

    if (!activeLanguage) {
      return reply.code(409).send({
        ok: false,
        error: "NO_ACTIVE_LEARNING_LANGUAGE",
      });
    }

    const vocab = await prisma.vocab.findFirst({
      where: { id: vocabId, userId: req.userId, list: { learningLanguageId: activeLanguage.id } },
      select: { id: true, listId: true, word: true, translation: true, learnedAt: true },
    });
    if (!vocab) return reply.status(404).send({ ok: false, error: "VOCAB_NOT_FOUND" });

    if (body.listId && body.listId !== vocab.listId) {
      const list = await prisma.vocabList.findFirst({
        where: { id: body.listId, userId: req.userId, learningLanguageId: activeLanguage.id },
        select: { id: true },
      });
      if (!list) return reply.status(404).send({ ok: false, error: "LIST_NOT_FOUND" });
    }

    const fields = body.word !== undefined ? wordFields(body.word) : undefined;
    const translation = body.translation === undefined ? undefined : body.translation || null;
    const meaningChanged =
      (fields !== undefined && fields.word !== vocab.word) ||
      (translation !== undefined && translation !== vocab.translation);

    try {
      const updated = await prisma.vocab.update({
        where: { id: vocab.id },
        data: {
          listId: body.listId,
          ...fields,
          translation,
          learnedAt:
            body.learned === undefined
              ? undefined
              : body.learned
                ? (vocab.learnedAt ?? new Date())
                : null,
          // As frases com uso errado foram escritas para a palavra antiga.
          misuses: meaningChanged ? [] : undefined,
          examples: body.examples
            ? { deleteMany: {}, create: body.examples.map((text) => ({ text })) }
            : undefined,
        },
        include: {
          examples: { select: { id: true, text: true } },
          notes: { select: { id: true, text: true, createdAt: true }, orderBy: { createdAt: "desc" } },
        },
      });

      return VocabDetailSchema.parse(updated);
    } catch (e) {
      if (isPrismaP2002(e)) {
        return reply.status(409).send({
          ok: false,
          error: "VOCAB_ALREADY_EXISTS",
          fields: ["listId", "wordNormalized"],
        });
      }
      throw e;
    }
  });

  // DELETE /vocabs/:vocabId
  // Apaga também exemplos, notas, revisões e progresso da palavra (cascade no banco).
  app.delete("/vocabs/:vocabId", async (req, reply) => {
    const { vocabId } = req.params as { vocabId: string };

    const activeLanguage = await getActiveLearningLanguage(req.userId);

    if (!activeLanguage) {
      return reply.code(409).send({
        ok: false,
        error: "NO_ACTIVE_LEARNING_LANGUAGE",
      });
    }

    const { count } = await prisma.vocab.deleteMany({
      where: { id: vocabId, userId: req.userId, list: { learningLanguageId: activeLanguage.id } },
    });

    if (count === 0) {
      return reply.status(404).send({ ok: false, error: "VOCAB_NOT_FOUND" });
    }

    return { ok: true };
  });

  // POST /vocabs/:vocabId/notes
  app.post("/vocabs/:vocabId/notes", async (req, reply) => {
    const { vocabId } = req.params as { vocabId: string };

    const parsed = NoteBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({ ok: false, error: "INVALID_BODY", issues: parsed.error.issues });
    }

    const activeLanguage = await getActiveLearningLanguage(req.userId);

    if (!activeLanguage) {
      return reply.code(409).send({
        ok: false,
        error: "NO_ACTIVE_LEARNING_LANGUAGE",
      });
    }

    const vocab = await prisma.vocab.findFirst({
      where: { id: vocabId, userId: req.userId, list: { learningLanguageId: activeLanguage.id } },
      select: { id: true },
    });
    if (!vocab) return reply.status(404).send({ ok: false, error: "VOCAB_NOT_FOUND" });

    return prisma.vocabNote.create({
      data: { vocabId: vocab.id, text: parsed.data.text },
      select: { id: true, text: true, createdAt: true },
    });
  });

  // PATCH /vocabs/:vocabId/notes/:noteId
  app.patch("/vocabs/:vocabId/notes/:noteId", async (req, reply) => {
    const { vocabId, noteId } = req.params as { vocabId: string; noteId: string };

    const parsed = NoteBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({ ok: false, error: "INVALID_BODY", issues: parsed.error.issues });
    }

    // A nota só é encontrada pela palavra do próprio usuário.
    const note = await prisma.vocabNote.findFirst({
      where: { id: noteId, vocabId, vocab: { userId: req.userId } },
      select: { id: true },
    });
    if (!note) return reply.status(404).send({ ok: false, error: "NOTE_NOT_FOUND" });

    return prisma.vocabNote.update({
      where: { id: note.id },
      data: { text: parsed.data.text },
      select: { id: true, text: true, createdAt: true },
    });
  });

  // DELETE /vocabs/:vocabId/notes/:noteId
  app.delete("/vocabs/:vocabId/notes/:noteId", async (req, reply) => {
    const { vocabId, noteId } = req.params as { vocabId: string; noteId: string };

    const { count } = await prisma.vocabNote.deleteMany({
      where: { id: noteId, vocabId, vocab: { userId: req.userId } },
    });
    if (count === 0) return reply.status(404).send({ ok: false, error: "NOTE_NOT_FOUND" });

    return { ok: true };
  });

  app.post('/vocabs/preview', async (req, reply) => {
    const body = PreviewVocabBodySchema.parse(req.body);
    const activeLanguage = await getActiveLearningLanguage(req.userId);

    if (!activeLanguage) {
      return reply.code(409).send({
        ok: false,
        error: "NO_ACTIVE_LEARNING_LANGUAGE",
      });
    }
    const user = await prisma.user.findUnique({
      where: {
        id: req.userId,
      },
      select: {
        nativeLanguage: true,
      },
    });

    if (!user) return reply.status(404).send({ ok: false, error: 'USER_NOT_FOUND' });

    const { word } = wordFields(body.word);

    const enriched = await enrichVocabViaGemini({
      nativeLanguage: user.nativeLanguage,
      targetLanguage: activeLanguage.language,
      level: activeLanguage.level,
      goal: activeLanguage.goal,
      word,
    });

    return PreviewVocabResponseSchema.parse({
      translation: enriched.translation ?? null,
      examples: (enriched.examples ?? []).slice(0, 3),
    });
  });

  // POST /vocabs/preview-from-translation
  // Caminho inverso do preview: do idioma nativo para a palavra a aprender.
  app.post("/vocabs/preview-from-translation", async (req, reply) => {
    const parsed = PreviewFromTranslationBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({ ok: false, error: "INVALID_BODY", issues: parsed.error.issues });
    }

    const activeLanguage = await getActiveLearningLanguage(req.userId);

    if (!activeLanguage) {
      return reply.code(409).send({
        ok: false,
        error: "NO_ACTIVE_LEARNING_LANGUAGE",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { nativeLanguage: true },
    });
    if (!user) return reply.status(404).send({ ok: false, error: "USER_NOT_FOUND" });

    const options = await suggestWordsViaGemini({
      nativeLanguage: user.nativeLanguage,
      targetLanguage: activeLanguage.language,
      level: activeLanguage.level,
      goal: activeLanguage.goal,
      translation: parsed.data.translation,
    });

    return { options };
  });
};
