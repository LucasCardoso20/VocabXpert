import { prisma } from "@vocabxpert/db";
import { wordFields } from "../../utils/wordFields.js";
import {
  generateInitialVocabsViaGemini,
  type GenerateInitialVocabsInput,
} from "../ai/initialVocabs.gemini.js";
import { keepTrying } from "../ai/keepTrying.js";

type Input = GenerateInitialVocabsInput & { userId: string; listId: string };

/** Primeiras palavras da lista, insistindo se a IA estiver sobrecarregada. Nunca lança erro. */
export async function createStarterWords({ userId, listId, ...input }: Input) {
  try {
    const items = await keepTrying(() => generateInitialVocabsViaGemini(input));

    // Se a IA demorou, a pessoa pode já ter adicionado alguma destas palavras.
    const saved = await prisma.vocab.findMany({
      where: { listId },
      select: { wordNormalized: true },
    });
    const seen = new Set(saved.map(({ wordNormalized }) => wordNormalized));

    for (const { word: text, translation, examples } of items) {
      const { word, wordNormalized } = wordFields(text);
      if (seen.has(wordNormalized)) continue;
      seen.add(wordNormalized);

      await prisma.vocab.create({
        data: {
          userId,
          listId,
          word,
          wordNormalized,
          translation,
          examples: { create: examples.map((example) => ({ text: example })) },
        },
      });
    }
  } catch (error) {
    console.error("Palavras do cadastro não foram criadas:", error);
  }
}
