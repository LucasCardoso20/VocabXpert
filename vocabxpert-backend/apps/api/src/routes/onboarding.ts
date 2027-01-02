import type { FastifyPluginAsync } from "fastify";
import { prisma } from "@vocabxpert/db";
import { OnboardingBodySchema, OnboardingResponseSchema } from "../http/onboarding.js";
import { availableEmail, findRegisteredUser } from "../services/auth/registeredUser.ts";
import { createStarterTexts } from "../services/readings/library.js";
import { readingSubjects } from "../services/readings/interests.js";
import { createStarterWords } from "../services/vocab/createStarterWords.js";

const INITIAL_VOCABS_COUNT = 10;
const STARTERS_WAIT_MS = 20_000;

export const onboardingRoutes: FastifyPluginAsync = async (app) => {
  app.post("/onboarding", { config: { auth: "account" } }, async (req, reply) => {
    const startedAt = Date.now();

    // 0) Parse + log de entrada
    const body = OnboardingBodySchema.parse(req.body);

    // Repetir o cadastro (ex.: a resposta se perdeu na rede) não cria outro usuário.
    const existing = await findRegisteredUser(req.account.uid);
    if (existing) return reply.send(existing);

    const email = await availableEmail(req.account.email);

    const { goal } = body;
    const interestNames = [...body.interests, ...body.customInterests]
      .map((s) => s.trim())
      .filter(Boolean);

    req.log.info(
      {
        step: "ONBOARDING_START",
        nativeLanguage: body.nativeLanguage,
        targetLanguage: body.targetLanguage,
        level: body.level,
        interestCount: interestNames.length,
        hasGoal: Boolean(goal),
      },
      "onboarding"
    );

    // 1) DB transaction
    const dbStartedAt = Date.now();
    const { userId, defaultListId } = await prisma.$transaction(async (tx: any) => {
  // Mantemos targetLanguage e level temporariamente porque partes
  // atuais do app e do Gemini ainda podem depender desses campos.
  const user = await tx.user.create({
    data: {
      firebaseUid: req.account.uid,
      email,
      passwordHash: null,
      displayName: body.userName?.trim() || req.account.name || "Usuário",
      nativeLanguage: body.nativeLanguage,
      targetLanguage: body.targetLanguage,
      level: body.level,
    },
    select: {
      id: true,
    },
  });

  // Cria o primeiro idioma de estudo do usuário.
  const learningLanguage = await tx.userLearningLanguage.create({
    data: {
      userId: user.id,
      language: body.targetLanguage,
      level: body.level,
      ...(goal && { goal: goal.summary, goalTopics: goal.topics, focus: goal.focus }),
    },
    select: {
      id: true,
    },
  });

  // O primeiro idioma criado já é o idioma ativo.
  await tx.user.update({
    where: { id: user.id },
    data: {
      activeLearningLanguageId: learningLanguage.id,
    },
  });

  // A Lista Geral pertence ao idioma escolhido no onboarding.
  const defaultList = await tx.vocabList.create({
    data: {
      userId: user.id,
      learningLanguageId: learningLanguage.id,
      name: "Lista Geral",
      isDefault: true,
    },
    select: {
      id: true,
    },
  });

  if (interestNames.length > 0) {
    const interests = await Promise.all(
      interestNames.map((name) =>
        tx.interest.upsert({
          where: { name },
          update: {},
          create: { name },
        })
      )
    );

    await tx.userInterest.createMany({
      data: interests.map((interest) => ({
        userId: user.id,
        interestId: interest.id,
      })),
      skipDuplicates: true,
    });
  }

  return {
    userId: user.id,
    defaultListId: defaultList.id,
  };
});

    req.log.info(
      {
        step: "DB_CREATED",
        userId,
        defaultListId,
        dbMs: Date.now() - dbStartedAt,
      },
      "onboarding"
    );

    // Os textos e as palavras são criados ao mesmo tempo. Se a IA demorar ou estiver
    // sobrecarregada, o cadastro termina e eles chegam depois.
    const subjects = readingSubjects(goal?.topics ?? [], interestNames);
    const starters = Promise.all([
      createStarterTexts(
        { userId, nativeLanguage: body.nativeLanguage, language: body.targetLanguage, level: body.level },
        subjects
      ),
      ...(body.seedInitialVocabs === false
        ? []
        : [
            createStarterWords({
              userId,
              listId: defaultListId,
              nativeLanguage: body.nativeLanguage,
              targetLanguage: body.targetLanguage,
              level: body.level,
              interests: [...new Set([...(goal?.topics ?? []), ...interestNames])],
              goal: goal?.summary ?? null,
              count: INITIAL_VOCABS_COUNT,
            }),
          ]),
    ]);

    let timer: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([
      starters,
      new Promise((resolve) => {
        timer = setTimeout(resolve, STARTERS_WAIT_MS);
      }),
    ]);
    clearTimeout(timer);

    const payload = { userId, defaultListId };
    OnboardingResponseSchema.parse(payload);

    req.log.info(
      { step: "ONBOARDING_DONE", totalMs: Date.now() - startedAt, userId, defaultListId },
      "onboarding"
    );

    return reply.send(payload);
  });
};