import { prisma } from "@vocabxpert/db";
import { AiError, type AiFailure } from "../ai/askGemini.js";
import { keepTrying } from "../ai/keepTrying.js";
import { generateReadingViaGemini } from "../ai/readingText.gemini.js";
import { ENGLISH_TEXTS } from "./englishTexts.js";
import { prepareGlossary } from "./glossary.js";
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

type Job = Subject & { userId: string };

/** Textos sendo escritos agora. Ficam na memória: se o servidor reiniciar, basta pedir de novo. */
const jobs = new Set<Job>();
/** Motivo da última desistência de cada usuário, até ele pedir outro texto. */
const failures = new Map<string, AiFailure>();

/** Situação dos textos que o usuário pediu para este idioma e nível. */
export function creationStatus(userId: string, { language, level }: Shelf) {
  const creating = [...jobs].filter(
    (job) => job.userId === userId && job.language === language && job.level === level
  );

  return {
    creating: creating.map(({ interest }) => interest),
    failure: creating.length === 0 ? (failures.get(userId) ?? null) : null,
  };
}

/**
 * Escreve um texto em segundo plano, insistindo se a IA estiver sobrecarregada, e em
 * seguida prepara os significados das palavras. Nunca lança erro.
 */
export async function createText(job: Job, nativeLanguage: string, existingTitles: string[]) {
  const { userId, language, level, interest } = job;
  jobs.add(job);
  failures.delete(userId);

  try {
    const text = await keepTrying(() =>
      generateReadingViaGemini({ language, level, interest, existingTitles })
    );
    const { id } = await prisma.readingText.create({
      data: { language, level, interest, ...text },
      select: { id: true },
    });

    prepareGlossary({ id, language, paragraphs: text.paragraphs }, nativeLanguage);
  } catch (error) {
    console.error(`Texto em ${language} (${level}) não foi criado:`, error);
    failures.set(userId, error instanceof AiError ? error.reason : "OTHER");
  } finally {
    jobs.delete(job);
  }
}

/**
 * Textos do cadastro: um para cada um dos primeiros interesses, ao mesmo tempo.
 * Pula os que a IA já escreveu para outra pessoa. Nunca lança erro.
 */
export async function createStarterTexts(
  { userId, nativeLanguage, ...shelf }: Shelf & { userId: string; nativeLanguage: string },
  interestNames: string[]
) {
  try {
    const interests = readingInterests(interestNames).slice(0, STARTER_TEXTS);
    const ready = await findGeneratedTexts(shelf, interests);
    const missing = interests.filter((name) => !ready.some(({ interest }) => interest === name));

    await Promise.all(
      missing.map((interest) =>
        createText(
          { ...shelf, userId, interest },
          nativeLanguage,
          titlesAbout(interest, findBuiltInTexts(shelf, [interest]))
        )
      )
    );
  } catch (error) {
    console.error("Textos do cadastro não foram criados:", error);
  }
}
