import { prisma } from "@vocabxpert/db";
import { keepTrying } from "../ai/keepTrying.js";
import { explainWordViaGemini } from "../ai/wordInContext.gemini.js";
import { findWord } from "../study/sentences.js";

const MAX_EXAMPLES = 3;

type Input = {
  vocabId: string;
  word: string;
  sentence: string;
  nativeLanguage: string;
  targetLanguage: string;
  level: string;
};

/** Completa os exemplos em segundo plano, com o mesmo sentido que a palavra tem na frase. */
export function addExamplesLater({ vocabId, ...input }: Input) {
  const addExamples = async () => {
    const { examples } = await explainWordViaGemini(input);
    const current = await prisma.vocab.findUnique({
      where: { id: vocabId },
      select: { examples: { select: { text: true } } },
    });
    // A palavra pode ter sido apagada enquanto a IA respondia.
    if (!current) return;

    const existing = new Set(current.examples.map(({ text }) => text));
    const missing = examples
      .filter((text) => !existing.has(text) && findWord(text, input.word, input.targetLanguage))
      .slice(0, Math.max(0, MAX_EXAMPLES - existing.size));

    await prisma.vocabExample.createMany({ data: missing.map((text) => ({ vocabId, text })) });
  };

  keepTrying(addExamples).catch((error) =>
    console.error(`Exemplos de ${vocabId} não foram criados:`, error)
  );
}
