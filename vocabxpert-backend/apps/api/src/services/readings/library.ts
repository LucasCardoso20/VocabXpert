import { prisma } from "@vocabxpert/db";
import { generateReadingViaGemini } from "../ai/readingText.gemini.js";
import { ENGLISH_TEXTS } from "./englishTexts.js";
import { readingInterests } from "./interests.js";
import type { ReadingText } from "./types.js";

const MAX_TEXTS = 100;
const MAX_TITLES = 20;
const STARTER_TEXTS = 3;

type Shelf = Pick<ReadingText, "language" | "level">;
type Subject = Shelf & Pick<ReadingText, "interest">;

/** Textos criados pela IA para o idioma e nível, dos mais novos aos mais antigos. */
async function findGeneratedTexts({ language, level }: Shelf, interests: string[]) {
  const texts = await prisma.readingText.findMany({
    where: { language, level, interest: { in: interests } },
    orderBy: { createdAt: "desc" },
    take: MAX_TEXTS,
    select: { id: true, language: true, level: true, interest: true, title: true, paragraphs: true },
  });

  return texts.map((text) => ({ ...text, paragraphs: text.paragraphs as string[] }));
}

const findBuiltInTexts = ({ language, level }: Shelf, interests: string[]) =>
  ENGLISH_TEXTS.filter(
    (text) => text.language === language && text.level === level && interests.includes(text.interest)
  );

export async function findTexts(shelf: Shelf, interests: string[]) {
  return [...(await findGeneratedTexts(shelf, interests)), ...findBuiltInTexts(shelf, interests)];
}

export const titlesAbout = (interest: string, texts: { interest: string; title: string }[]) =>
  texts
    .filter((text) => text.interest === interest)
    .slice(0, MAX_TITLES)
    .map((text) => text.title);

/** Cria um texto com a IA e guarda. Falha com AiError se a IA não responder. */
export async function createText({ language, level, interest }: Subject, existingTitles: string[]) {
  const generated = await generateReadingViaGemini({ language, level, interest, existingTitles });
  const { id } = await prisma.readingText.create({
    data: { language, level, interest, ...generated },
    select: { id: true },
  });

  return { id, language, level, interest, ...generated };
}

/**
 * Textos do cadastro: um para cada um dos primeiros interesses, ao mesmo tempo.
 * Pula os que a IA já escreveu para outra pessoa. Nunca lança erro: devolve as falhas.
 */
export async function createStarterTexts(shelf: Shelf, interestNames: string[]) {
  try {
    const interests = readingInterests(interestNames).slice(0, STARTER_TEXTS);
    const ready = await findGeneratedTexts(shelf, interests);
    const missing = interests.filter((name) => !ready.some(({ interest }) => interest === name));

    const results = await Promise.allSettled(
      missing.map((interest) =>
        createText({ ...shelf, interest }, titlesAbout(interest, findBuiltInTexts(shelf, [interest])))
      )
    );

    const errors = results.flatMap((r) => (r.status === "rejected" ? [r.reason as unknown] : []));
    return { created: results.length - errors.length, errors };
  } catch (error) {
    return { created: 0, errors: [error] };
  }
}
