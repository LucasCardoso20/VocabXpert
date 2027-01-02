import type { FastifyPluginAsync } from "fastify";
import { prisma } from "@vocabxpert/db";

import { ReminderWordsResponseSchema } from "../http/reminders.js";
import { getActiveLearningLanguage } from "../lib/active-learning-language.js";
import { pickReminderWords } from "../services/reminders/pickReminderWords.js";

const MAX_WORDS = 60;

export const remindersRoutes: FastifyPluginAsync = async (app) => {
  // GET /reminders/words
  // Palavras do idioma ativo para o app agendar as notificações no próprio celular.
  app.get("/reminders/words", async (req, reply) => {
    const activeLanguage = await getActiveLearningLanguage(req.userId);

    if (!activeLanguage) {
      return reply.code(409).send({
        ok: false,
        error: "NO_ACTIVE_LEARNING_LANGUAGE",
      });
    }

    const vocabs = await prisma.vocab.findMany({
      where: {
        userId: req.userId,
        list: { learningLanguageId: activeLanguage.id },
        learnedAt: null,
        // Sem tradução não há o que mostrar na notificação.
        translation: { not: null },
        NOT: { translation: "" },
      },
      select: {
        id: true,
        createdAt: true,
        progresses: { where: { userId: req.userId }, select: { nextDueAt: true }, take: 1 },
      },
    });

    const ids = pickReminderWords(vocabs, new Date(), MAX_WORDS).map((vocab) => vocab.id);

    const words = await prisma.vocab.findMany({
      where: { id: { in: ids } },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: {
        id: true,
        word: true,
        translation: true,
        createdAt: true,
        examples: { select: { text: true }, orderBy: { id: "asc" }, take: 5 },
      },
    });

    return ReminderWordsResponseSchema.parse({
      items: words.map((vocab) => ({
        ...vocab,
        examples: vocab.examples.map((example) => example.text),
      })),
    });
  });
};
