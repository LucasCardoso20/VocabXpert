import { prisma } from "@vocabxpert/db";
import { canonicalLanguageCode } from "../../lib/languages.js";
import { wordFields } from "../../utils/wordFields.js";
import { generateGlossaryViaGemini, type GlossaryEntries } from "../ai/glossary.gemini.js";
import { keepTrying } from "../ai/keepTrying.js";
import { segmentText } from "./segmentText.js";
import type { ReadingText } from "./types.js";

type Text = Pick<ReadingText, "id" | "language" | "paragraphs">;

const running = new Set<string>();

const jobKey = (text: Text, nativeLanguage: string) =>
  `${text.id}/${canonicalLanguageCode(nativeLanguage)}`;

const segmentAll = (text: Text) =>
  text.paragraphs.map((paragraph) => segmentText(paragraph, text.language));

async function createGlossary(text: Text, nativeLanguage: string) {
  const sentences = segmentAll(text)
    .flat()
    .map(({ text: sentence, tokens }) => ({
      text: sentence,
      words: [
        ...new Set(tokens.filter(({ isWord }) => isWord).map((token) => token.text.toLowerCase())),
      ],
    }));

  const entries = await generateGlossaryViaGemini(sentences, nativeLanguage, text.language);
  const id = { readingId: text.id, nativeLanguage: canonicalLanguageCode(nativeLanguage) };

  await prisma.readingGlossary.upsert({
    where: { readingId_nativeLanguage: id },
    update: { entries },
    create: { ...id, entries },
  });
}

/** Prepara os significados em segundo plano, uma vez por texto e idioma nativo. */
export function prepareGlossary(text: Text, nativeLanguage: string) {
  const key = jobKey(text, nativeLanguage);
  if (running.has(key)) return;

  running.add(key);
  keepTrying(() => createGlossary(text, nativeLanguage))
    .catch((error) => console.error(`Glossário de ${key} não foi criado:`, error))
    .finally(() => running.delete(key));
}

export const isPreparingGlossary = (text: Text, nativeLanguage: string) =>
  running.has(jobKey(text, nativeLanguage));

type Reader = { userId: string; nativeLanguage: string; learningLanguageId: string };

/**
 * Significados por posição no texto ("parágrafo-frase-token"), com as listas em que o
 * usuário já tem cada palavra. Null enquanto não estiverem prontos.
 */
export async function findGlossary(text: Text, reader: Reader) {
  const stored = await prisma.readingGlossary.findUnique({
    where: {
      readingId_nativeLanguage: {
        readingId: text.id,
        nativeLanguage: canonicalLanguageCode(reader.nativeLanguage),
      },
    },
  });
  if (!stored) return null;

  const entries = stored.entries as GlossaryEntries;
  const normalized = (word: string) => wordFields(word).wordNormalized;

  const saved = await prisma.vocab.findMany({
    where: {
      userId: reader.userId,
      wordNormalized: {
        in: entries.flatMap((s) => Object.values(s).map(({ word }) => normalized(word))),
      },
      list: { learningLanguageId: reader.learningLanguageId },
    },
    select: {
      wordNormalized: true,
      list: { select: { id: true, name: true, isDefault: true } },
    },
  });

  const glossary: Record<string, { word: string; translation: string; savedIn: (typeof saved)[number]["list"][] }> = {};
  let sentenceIndex = 0;

  segmentAll(text).forEach((sentences, p) =>
    sentences.forEach(({ tokens }, s) => {
      const sentence = entries[sentenceIndex++] ?? {};

      tokens.forEach((token, i) => {
        const key = token.text.toLowerCase();
        if (!token.isWord || !Object.hasOwn(sentence, key)) return;

        const { word, translation } = sentence[key];
        glossary[`${p}-${s}-${i}`] = {
          word,
          translation,
          savedIn: saved
            .filter(({ wordNormalized }) => wordNormalized === normalized(word))
            .map(({ list }) => list),
        };
      });
    })
  );

  return glossary;
}
