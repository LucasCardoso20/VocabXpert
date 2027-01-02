import type { FastifyPluginAsync } from "fastify";
import { prisma } from "@vocabxpert/db";
import { GoalChatBodySchema, GoalPlanSchema } from "../http/goal.js";
import { canonicalLanguageCode } from "../lib/languages.js";
import { AiError } from "../services/ai/askGemini.js";
import { continueGoalChat } from "../services/ai/goalChat.gemini.js";
import { interestKey } from "../services/readings/interests.js";
import { createStarterTexts } from "../services/readings/library.js";

const INVALID_BODY = { ok: false, error: "INVALID_BODY" };

export const goalRoutes: FastifyPluginAsync = async (app) => {
  // POST /goal-chat
  // Próxima fala do Vox. Não salva nada, e vale também antes do cadastro.
  app.post("/goal-chat", { config: { auth: "account" } }, async (req, reply) => {
    const body = GoalChatBodySchema.safeParse(req.body);
    if (!body.success) return reply.code(400).send(INVALID_BODY);

    try {
      return await continueGoalChat(body.data);
    } catch (err) {
      req.log.error({ err }, "GOAL_CHAT_FAILED");
      return reply.code(502).send({
        ok: false,
        error: "AI_UNAVAILABLE",
        reason: err instanceof AiError ? err.reason : "OTHER",
      });
    }
  });

  // PUT /profile/languages/:languageId/goal
  // Salva o objetivo e começa a escrever os textos dele em segundo plano.
  app.put<{ Params: { languageId: string } }>(
    "/profile/languages/:languageId/goal",
    async (req, reply) => {
      const body = GoalPlanSchema.safeParse(req.body);
      if (!body.success) return reply.code(400).send(INVALID_BODY);

      const learning = await prisma.userLearningLanguage.findFirst({
        where: { id: req.params.languageId, userId: req.userId },
        select: { id: true, language: true, level: true, user: { select: { nativeLanguage: true } } },
      });
      if (!learning) {
        return reply.code(404).send({ ok: false, error: "LEARNING_LANGUAGE_NOT_FOUND" });
      }

      const { summary, topics, focus } = body.data;
      await prisma.userLearningLanguage.update({
        where: { id: learning.id },
        data: { goal: summary, goalTopics: topics, focus },
      });

      void createStarterTexts(
        {
          userId: req.userId,
          nativeLanguage: learning.user.nativeLanguage,
          language: canonicalLanguageCode(learning.language),
          level: learning.level,
        },
        topics.map(interestKey)
      );

      return { ok: true };
    }
  );
};
