import { prisma } from "@vocabxpert/db";
import { generateMisusesViaGemini } from "../ai/misuses.gemini.js";
import { WRONG_EXAMPLES } from "./buildExercise.js";
import { findWord, isLongPhrase } from "./sentences.js";

const BATCH_SIZE = 10;
const LOOKAHEAD = 3;
const MAX_WAIT_MS = 10_000;

type PendingVocab = {
  id: string;
  word: string;
  translation: string | null;
  examples: string[];
};

/** Palavras sendo preparadas agora, para não pedir duas vezes à IA. */
const inFlight = new Map<string, Promise<void>>();

async function generateAndSave(vocabs: PendingVocab[], language: string, level: string) {
  const misuses = await generateMisusesViaGemini(vocabs, language, level);
  if (!misuses) return;

  for (const [i, { id, word, translation }] of vocabs.entries()) {
    if (misuses[i].length < WRONG_EXAMPLES) continue;
    // Se a palavra foi editada enquanto a IA respondia, as frases já não servem.
    await prisma.vocab.updateMany({
      where: { id, word, translation },
      data: { misuses: misuses[i] },
    });
  }
}

function start(vocabs: PendingVocab[], language: string, level: string) {
  if (vocabs.length === 0) return;

  const job = generateAndSave(vocabs, language, level)
    .catch((err) => console.error({ err }, "Failed to prepare misuses."))
    .finally(() => vocabs.forEach((v) => inFlight.delete(v.id)));
  for (const { id } of vocabs) inFlight.set(id, job);
}

/**
 * Cria as frases com uso errado que faltam para as próximas palavras da sessão.
 * Elas ficam salvas na palavra, então cada uma só passa pela IA uma vez.
 *
 * Com `waitForFirst`, espera a primeira palavra ficar pronta. Sem ele, tudo roda em
 * segundo plano e a palavra usa outro tipo de exercício enquanto isso.
 */
export async function prepareMisuses(input: {
  vocabIds: string[];
  language: string;
  level: string;
  waitForFirst: boolean;
}) {
  const { vocabIds, language, level, waitForFirst } = input;

  const rows = await prisma.vocab.findMany({
    where: { id: { in: vocabIds }, misuses: { isEmpty: true } },
    select: { id: true, word: true, translation: true, examples: { select: { text: true } } },
  });
  const missing = rows
    .map((v) => ({ ...v, examples: v.examples.map((e) => e.text) }))
    // Sem um exemplo certo, o exercício não pode ser montado de qualquer forma.
    .filter(
      (v) =>
        !inFlight.has(v.id) &&
        !isLongPhrase(v.word, language) &&
        v.examples.some((e) => findWord(e, v.word, language))
    )
    .sort((a, b) => vocabIds.indexOf(a.id) - vocabIds.indexOf(b.id));

  // Sozinha no pedido, a palavra que o aluno está esperando fica pronta mais rápido.
  if (waitForFirst && missing[0]?.id === vocabIds[0]) {
    start(missing.splice(0, 1), language, level);
  }

  const upcoming = new Set(vocabIds.slice(0, LOOKAHEAD));
  if (missing.some((v) => upcoming.has(v.id))) {
    start(missing.slice(0, BATCH_SIZE), language, level);
  }

  const first = inFlight.get(vocabIds[0]);
  if (waitForFirst && first) {
    let timer: NodeJS.Timeout | undefined;
    await Promise.race([
      first,
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, MAX_WAIT_MS);
      }),
    ]);
    clearTimeout(timer);
  }
}
