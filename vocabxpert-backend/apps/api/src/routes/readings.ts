import type { FastifyPluginAsync } from "fastify";
import { prisma } from "@vocabxpert/db";
import {
  CreateReadingBodySchema,
  ExplainWordBodySchema,
  ExplainWordResponseSchema,
  ReadingDetailSchema,
  ReadingListResponseSchema,
  ReadingSummarySchema,
} from "../http/readings.js";
import { getActiveLearningLanguage } from "../lib/active-learning-language.js";
import { speechLocaleFor } from "../lib/languages.js";
import { generateReadingViaGemini } from "../services/ai/readingText.gemini.js";
import { explainWordViaGemini } from "../services/ai/wordInContext.gemini.js";
import { ENGLISH_TEXTS } from "../services/readings/englishTexts.js";
import { interestKey, leastCoveredInterest, readingInterests } from "../services/readings/interests.js";
import { segmentText } from "../services/readings/segmentText.js";
import { shuffleOptions } from "../services/readings/shuffleOptions.js";
import type { ReadingText } from "../services/readings/types.js";
import { findWord } from "../services/study/sentences.js";
import { wordFields } from "../utils/wordFields.js";

const MAX_TEXTS = 100;
const MAX_EXAMPLE_LENGTH = 200;

type Shelf = Pick<ReadingText, "language" | "level">;

const toSummary = (text: Omit<ReadingText, "questions">) => ({
  ...text,
  preview: text.paragraphs[0] ?? "",
});

/** Textos do idioma e nível: primeiro os criados pela IA, dos mais novos aos mais antigos. */
async function findTexts({ language, level }: Shelf, interests: string[]) {
  const generated = await prisma.readingText.findMany({
    where: { language, level, interest: { in: interests } },
    orderBy: { createdAt: "desc" },
    take: MAX_TEXTS,
    select: { id: true, language: true, level: true, interest: true, title: true, paragraphs: true },
  });

  return [
    ...generated.map((text) => ({ ...text, paragraphs: text.paragraphs as string[] })),
    ...ENGLISH_TEXTS.filter(
      (text) =>
        text.language === language && text.level === level && interests.includes(text.interest)
    ),
  ];
}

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
    interests: readingInterests(user.interests.map(({ interest }) => interest.name)),
  };
}

const NO_ACTIVE_LANGUAGE = { ok: false, error: "NO_ACTIVE_LEARNING_LANGUAGE" };
const INVALID_BODY = { ok: false, error: "INVALID_BODY" };
const AI_UNAVAILABLE = { ok: false, error: "AI_UNAVAILABLE" };

export const readingsRoutes: FastifyPluginAsync = async (app) => {
  // GET /readings
  // Textos do idioma ativo, no nível e nos interesses do usuário.
  app.get("/readings", async (req, reply) => {
    const reader = await getReader(req.userId);
    if (!reader) return reply.code(409).send(NO_ACTIVE_LANGUAGE);

    const texts = await findTexts(reader.activeLanguage, reader.interests);

    return ReadingListResponseSchema.parse({
      interests: reader.interests,
      items: texts.map(toSummary),
    });
  });

  // POST /readings
  // Cria um texto com a IA. Ele passa a valer para todos com o mesmo idioma, nível e interesse.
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
    const interest = requested || leastCoveredInterest(reader.interests, texts);

    let generated;
    try {
      generated = await generateReadingViaGemini({
        language,
        level,
        interest,
        existingTitles: texts
          .filter((text) => text.interest === interest)
          .slice(0, 20)
          .map((text) => text.title),
      });
    } catch (err) {
      req.log.error({ err, language, level }, "READING_GENERATION_FAILED");
      return reply.code(502).send(AI_UNAVAILABLE);
    }

    const created = await prisma.readingText.create({
      data: { language, level, interest, ...generated },
      select: { id: true },
    });

    return reply
      .code(201)
      .send(
        ReadingSummarySchema.parse(
          toSummary({ id: created.id, language, level, interest, ...generated })
        )
      );
  });

  // GET /readings/:readingId
  app.get<{ Params: { readingId: string } }>("/readings/:readingId", async (req, reply) => {
    const { readingId } = req.params;

    const text =
      ENGLISH_TEXTS.find(({ id }) => id === readingId) ??
      ((await prisma.readingText.findUnique({
        where: { id: readingId },
      })) as ReadingText | null);

    if (!text) return reply.code(404).send({ ok: false, error: "READING_NOT_FOUND" });

    return ReadingDetailSchema.parse({
      ...text,
      speechLocale: speechLocaleFor(text.language) ?? text.language,
      paragraphs: text.paragraphs.map((paragraph) => segmentText(paragraph, text.language)),
      questions: text.questions.map(shuffleOptions),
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
      return reply.code(502).send(AI_UNAVAILABLE);
    }

    const { word, wordNormalized } = wordFields(explained.word);

    // A frase do texto é o melhor exemplo, quando traz a palavra na forma que será salva.
    const examples =
      sentence.length <= MAX_EXAMPLE_LENGTH && findWord(sentence, word, activeLanguage.language)
        ? [sentence, ...explained.examples].slice(0, 3)
        : explained.examples;

    const saved = await prisma.vocab.findMany({
      where: {
        userId: req.userId,
        wordNormalized,
        list: { learningLanguageId: activeLanguage.id },
      },
      select: { list: { select: { id: true, name: true, isDefault: true } } },
    });

    return ExplainWordResponseSchema.parse({
      word,
      translation: explained.translation,
      examples,
      savedIn: saved.map(({ list }) => list),
    });
  });
};
