import { prisma } from "@vocabxpert/db";
import { canonicalLanguageCode } from "../../lib/languages.js";
import { wordFields } from "../../utils/wordFields.js";
import { generateGlossaryViaGemini, type GlossaryEntries } from "../ai/glossary.gemini.js";
import { keepTrying } from "../ai/keepTrying.js";
import { translateSentencesViaGemini } from "../ai/translation.gemini.js";
import { segmentText } from "./segmentText.js";
import type { ReadingText } from "./types.js";

type Text = Pick<ReadingText, "id" | "language" | "paragraphs">;

const running = new Set<string>();

const jobKey = (text: Text, nativeLanguage: string) =>
  `${text.id}/${canonicalLanguageCode(nativeLanguage)}`;

const storedId = (text: Text, nativeLanguage: string) => ({
  readingId_nativeLanguage: {
    readingId: text.id,
    nativeLanguage: canonicalLanguageCode(nativeLanguage),
  },
});

const segmentAll = (text: Text) =>
  text.paragraphs.map((paragraph) => segmentText(paragraph, text.language));

async function createGlossary(text: Text, nativeLanguage: string) {
  const where = storedId(text, nativeLanguage);
  if (await prisma.readingGlossary.findUnique({ where })) return;

  const sentences = segmentAll(text)
    .flat()
    .map(({ text: sentence, tokens }) => ({
      text: sentence,
      words: [
        ...new Set(tokens.filter(({ isWord }) => isWord).map((token) => token.text.toLowerCase())),
      ],
    }));

  const entries = await generateGlossaryViaGemini(sentences, nativeLanguage, text.language);

  await prisma.readingGlossary.upsert({
    where,
    update: { entries },
    create: { ...where.readingId_nativeLanguage, entries },
  });
}

async function createTranslations(text: Text, nativeLanguage: string) {
  const where = storedId(text, nativeLanguage);
  if (await prisma.readingTranslation.findUnique({ where })) return;

  const sentences = await translateSentencesViaGemini(
    segmentAll(text)
      .flat()
      .map((sentence) => sentence.text),
    nativeLanguage,
    text.language
  );

  await prisma.readingTranslation.upsert({
    where,
    update: { sentences },
    create: { ...where.readingId_nativeLanguage, sentences },
  });
}

/**
 * Prepara os significados das palavras e a tradução das frases em segundo plano,
 * uma vez por texto e idioma nativo.
 */
export function prepareGlossary(text: Text, nativeLanguage: string) {
  const key = jobKey(text, nativeLanguage);
  if (running.has(key)) return;

  running.add(key);
  const tasks = [createGlossary, createTranslations].map((create) =>
    keepTrying(() => create(text, nativeLanguage)).catch((error) =>
      console.error(`${create.name} de ${key} falhou:`, error)
    )
  );
  void Promise.all(tasks).finally(() => running.delete(key));
}

export const isPreparingGlossary = (text: Text, nativeLanguage: string) =>
  running.has(jobKey(text, nativeLanguage));

type Reader = { userId: string; nativeLanguage: string; learningLanguageId: string };

const normalized = (word: string) => wordFields(word).wordNormalized;

/** Devolve uma função que diz em quais listas do idioma a pessoa já tem a palavra ou frase. */
export async function findSavedIn(
  words: string[],
  { userId, learningLanguageId }: Omit<Reader, "nativeLanguage">
) {
  const saved = await prisma.vocab.findMany({
    where: { userId, wordNormalized: { in: words.map(normalized) }, list: { learningLanguageId } },
    select: {
      wordNormalized: true,
      list: { select: { id: true, name: true, isDefault: true } },
    },
  });

  return (word: string) =>
    saved.filter((v) => v.wordNormalized === normalized(word)).map(({ list }) => list);
}

/** Tradução de cada frase, por parágrafo, ou null enquanto não estiverem prontas. */
export async function findTranslations(text: Text, reader: Reader) {
  const stored = await prisma.readingTranslation.findUnique({
    where: storedId(text, reader.nativeLanguage),
  });
  if (!stored) return null;

  const paragraphs = segmentAll(text);
  const savedIn = await findSavedIn(
    paragraphs.flat().map((sentence) => sentence.text),
    reader
  );
  let index = 0;

  return paragraphs.map((sentences) =>
    sentences.map((sentence) => ({
      translation: stored.sentences[index++] ?? "",
      savedIn: savedIn(sentence.text),
    }))
  );
}

/**
 * Significados por posição no texto ("parágrafo-frase-token"), com as listas em que o
 * usuário já tem cada palavra. Null enquanto não estiverem prontos.
 */
export async function findGlossary(text: Text, reader: Reader) {
  const stored = await prisma.readingGlossary.findUnique({
    where: storedId(text, reader.nativeLanguage),
  });
  if (!stored) return null;

  const entries = stored.entries as GlossaryEntries;
  const savedIn = await findSavedIn(
    entries.flatMap((sentence) => Object.values(sentence).map(({ word }) => word)),
    reader
  );

  const glossary: Record<
    string,
    { word: string; translation: string; savedIn: ReturnType<typeof savedIn> }
  > = {};
  let sentenceIndex = 0;

  segmentAll(text).forEach((sentences, p) =>
    sentences.forEach(({ tokens }, s) => {
      const sentence = entries[sentenceIndex++] ?? {};

      tokens.forEach((token, i) => {
        const key = token.text.toLowerCase();
        if (!token.isWord || !Object.hasOwn(sentence, key)) return;

        const { word, translation } = sentence[key];
        glossary[`${p}-${s}-${i}`] = { word, translation, savedIn: savedIn(word) };
      });
    })
  );

  return glossary;
}
