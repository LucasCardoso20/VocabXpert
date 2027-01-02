import type { FastifyPluginAsync } from "fastify";
import { prisma } from "@vocabxpert/db";
import {
  CreateReadingBodySchema,
  ExplainWordBodySchema,
  ExplainWordResponseSchema,
  FinishReadingBodySchema,
  GlossaryResponseSchema,
  ReadingDetailSchema,
  ReadingListResponseSchema,
  TranslateExcerptBodySchema,
  TranslateExcerptResponseSchema,
} from "../http/readings.js";
import { getActiveLearningLanguage } from "../lib/active-learning-language.js";
import { speechLocaleFor } from "../lib/languages.js";
import { AiError } from "../services/ai/askGemini.js";
import { translateExcerptViaGemini } from "../services/ai/translation.gemini.js";
import { explainWordViaGemini } from "../services/ai/wordInContext.gemini.js";
import { ENGLISH_TEXTS } from "../services/readings/englishTexts.js";
import {
  findGlossary,
  findSavedIn,
  findTranslations,
  isPreparingGlossary,
  prepareGlossary,
} from "../services/readings/glossary.js";
import { interestKey, leastCoveredInterest, readingSubjects } from "../services/readings/interests.js";
import { creationStatus, createText, findTexts, titlesAbout } from "../services/readings/library.js";
import { segmentText } from "../services/readings/segmentText.js";
import { shuffleOptions } from "../services/readings/shuffleOptions.js";
import type { ReadingText } from "../services/readings/types.js";
import { findWord } from "../services/study/sentences.js";
import { wordFields } from "../utils/wordFields.js";

const MAX_EXAMPLE_LENGTH = 200;
/** Textos que a mesma pessoa pode pedir ao mesmo tempo, por causa da cota grátis. */
const MAX_CREATING = 3;

const toSummary = (text: Omit<ReadingText, "questions">, readIds: Set<string>) => ({
  ...text,
  isRead: readIds.has(text.id),
  preview: text.paragraphs[0] ?? "",
});

async function getReader(userId: string) {
  const [activeLanguage, user] = await Promise.all([
    getActiveLearningLanguage(userId),
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        nativeLanguage: true,
        interests: { select: { interest: { select: { name: true } } } },
      },
    }),
  ]);

  if (!activeLanguage || !user) return null;

  return {
    activeLanguage,
    nativeLanguage: user.nativeLanguage,
    interests: readingSubjects(
      activeLanguage.goalTopics,
      user.interests.map(({ interest }) => interest.name)
    ),
  };
}

type Reader = NonNullable<Awaited<ReturnType<typeof getReader>>>;

const glossaryReader = (userId: string, { nativeLanguage, activeLanguage }: Reader) => ({
  userId,
  nativeLanguage,
  learningLanguageId: activeLanguage.id,
});

async function findText(readingId: string) {
  return (
    ENGLISH_TEXTS.find(({ id }) => id === readingId) ??
    ((await prisma.readingText.findUnique({ where: { id: readingId } })) as ReadingText | null)
  );
}

const NO_ACTIVE_LANGUAGE = { ok: false, error: "NO_ACTIVE_LEARNING_LANGUAGE" };
const READING_NOT_FOUND = { ok: false, error: "READING_NOT_FOUND" };
const INVALID_BODY = { ok: false, error: "INVALID_BODY" };

/** O motivo permite ao app dizer o que fazer. O detalhe fica no log do servidor. */
const aiUnavailable = (err: unknown) => ({
  ok: false,
  error: "AI_UNAVAILABLE",
  reason: err instanceof AiError ? err.reason : "OTHER",
});

export const readingsRoutes: FastifyPluginAsync = async (app) => {
  // GET /readings
  // Textos do idioma ativo, no nível e nos interesses do usuário.
  app.get("/readings", async (req, reply) => {
    const reader = await getReader(req.userId);
    if (!reader) return reply.code(409).send(NO_ACTIVE_LANGUAGE);

    const texts = await findTexts(reader.activeLanguage, reader.interests);

    const read = await prisma.readText.findMany({
      where: { userId: req.userId, readingId: { in: texts.map(({ id }) => id) } },
      select: { readingId: true },
    });
    const readIds = new Set(read.map(({ readingId }) => readingId));

    return ReadingListResponseSchema.parse({
      interests: reader.interests,
      items: texts.map((text) => toSummary(text, readIds)),
      ...creationStatus(req.userId, reader.activeLanguage),
    });
  });

  // POST /readings
  // Pede um texto à IA e responde na hora. O app acompanha por GET /readings. O texto passa a valer para todos com o mesmo idioma, nível e interesse.
  app.post("/readings", async (req, reply) => {
    const body = CreateReadingBodySchema.safeParse(req.body ?? {});
    if (!body.success) return reply.code(400).send(INVALID_BODY);

    const reader = await getReader(req.userId);
    if (!reader) return reply.code(409).send(NO_ACTIVE_LANGUAGE);

    const requested = body.data.interest && interestKey(body.data.interest);
    if (requested && !reader.interests.includes(requested)) {
      return reply.code(404).send({ ok: false, error: "INTEREST_NOT_FOUND" });
    }

    const { language, level } = reader.activeLanguage;
    const texts = await findTexts(reader.activeLanguage, reader.interests);
    const { creating } = creationStatus(req.userId, reader.activeLanguage);

    if (creating.length >= MAX_CREATING) {
      return reply.code(202).send(creationStatus(req.userId, reader.activeLanguage));
    }

    const covered = [...texts, ...creating.map((interest) => ({ interest }))];
    const interest = requested || leastCoveredInterest(reader.interests, covered);

    void createText(
      { userId: req.userId, language, level, interest },
      reader.nativeLanguage,
      titlesAbout(interest, texts)
    );

    return reply.code(202).send(creationStatus(req.userId, reader.activeLanguage));
  });

  // GET /readings/:readingId
  app.get<{ Params: { readingId: string } }>("/readings/:readingId", async (req, reply) => {
    const { readingId } = req.params;

    const [text, reader] = await Promise.all([findText(readingId), getReader(req.userId)]);
    if (!text) return reply.code(404).send(READING_NOT_FOUND);
    if (!reader) return reply.code(409).send(NO_ACTIVE_LANGUAGE);

    const owner = glossaryReader(req.userId, reader);
    const [glossary, translations] = await Promise.all([
      findGlossary(text, owner),
      findTranslations(text, owner),
    ]);
    if (!glossary || !translations) prepareGlossary(text, reader.nativeLanguage);

    return ReadingDetailSchema.parse({
      ...text,
      speechLocale: speechLocaleFor(text.language) ?? text.language,
      paragraphs: text.paragraphs.map((paragraph) => segmentText(paragraph, text.language)),
      questions: text.questions.map(shuffleOptions),
      glossary,
      translations,
    });
  });

  // GET /readings/:readingId/glossary
  // O app consulta enquanto os significados do texto aberto estão sendo preparados.
  app.get<{ Params: { readingId: string } }>(
    "/readings/:readingId/glossary",
    async (req, reply) => {
      const { readingId } = req.params;

      const [text, reader] = await Promise.all([findText(readingId), getReader(req.userId)]);
      if (!text) return reply.code(404).send(READING_NOT_FOUND);
      if (!reader) return reply.code(409).send(NO_ACTIVE_LANGUAGE);

      // Lido antes da busca, para não perder um glossário que termine entre os dois.
      const preparing = isPreparingGlossary(text, reader.nativeLanguage);
      const owner = glossaryReader(req.userId, reader);
      const [glossary, translations] = await Promise.all([
        findGlossary(text, owner),
        findTranslations(text, owner),
      ]);

      return GlossaryResponseSchema.parse({
        glossary,
        translations,
        preparing: preparing && !(glossary && translations),
      });
    }
  );

  // PUT /readings/:readingId/result
  // Marca o texto como lido quando os exercícios são corrigidos.
  app.put<{ Params: { readingId: string } }>("/readings/:readingId/result", async (req, reply) => {
    const body = FinishReadingBodySchema.safeParse(req.body);
    if (!body.success) return reply.code(400).send(INVALID_BODY);

    const text = await findText(req.params.readingId);
    if (!text) return reply.code(404).send(READING_NOT_FOUND);

    const id = { userId: req.userId, readingId: text.id };
    await prisma.readText.upsert({
      where: { userId_readingId: id },
      update: body.data,
      create: { ...id, ...body.data },
    });

    return { ok: true };
  });

  // POST /readings/translate
  // Tradução de um trecho escolhido no texto. Não salva nada.
  app.post("/readings/translate", async (req, reply) => {
    const body = TranslateExcerptBodySchema.safeParse(req.body);
    if (!body.success) return reply.code(400).send(INVALID_BODY);

    const reader = await getReader(req.userId);
    if (!reader) return reply.code(409).send(NO_ACTIVE_LANGUAGE);

    let translation;
    try {
      translation = await translateExcerptViaGemini({
        ...body.data,
        nativeLanguage: reader.nativeLanguage,
        language: reader.activeLanguage.language,
      });
    } catch (err) {
      req.log.error({ err }, "TRANSLATE_EXCERPT_FAILED");
      return reply.code(502).send(aiUnavailable(err));
    }

    const savedIn = await findSavedIn([body.data.excerpt], glossaryReader(req.userId, reader));
    return TranslateExcerptResponseSchema.parse({
      translation,
      savedIn: savedIn(body.data.excerpt),
    });
  });

  // POST /readings/explain-word
  // Significado de uma palavra na frase em que ela aparece. Não salva nada.
  app.post("/readings/explain-word", async (req, reply) => {
    const body = ExplainWordBodySchema.safeParse(req.body);
    if (!body.success) return reply.code(400).send(INVALID_BODY);
    const { sentence } = body.data;

    const reader = await getReader(req.userId);
    if (!reader) return reply.code(409).send(NO_ACTIVE_LANGUAGE);
    const { activeLanguage, nativeLanguage } = reader;

    let explained;
    try {
      explained = await explainWordViaGemini({
        nativeLanguage,
        targetLanguage: activeLanguage.language,
        level: activeLanguage.level,
        word: body.data.word,
        sentence,
      });
    } catch (err) {
      req.log.error({ err }, "EXPLAIN_WORD_FAILED");
      return reply.code(502).send(aiUnavailable(err));
    }

    const { word } = wordFields(explained.word);

    // A frase do texto é o melhor exemplo, quando traz a palavra na forma que será salva.
    const examples =
      sentence.length <= MAX_EXAMPLE_LENGTH && findWord(sentence, word, activeLanguage.language)
        ? [sentence, ...explained.examples].slice(0, 3)
        : explained.examples;

    const savedIn = await findSavedIn([word], glossaryReader(req.userId, reader));

    return ExplainWordResponseSchema.parse({
      word,
      translation: explained.translation,
      examples,
      savedIn: savedIn(word),
    });
  });
};
