import { Prisma, prisma } from "@vocabxpert/db";
import {
  buildExercise,
  type ConcreteExerciseType,
  type StudyDirection,
  type StudyFocus,
} from "./buildExercise.js";

export type GeneratedExercise = {
  type: ConcreteExerciseType;
  payload: Prisma.JsonValue;
};

const vocabSelect = {
  word: true,
  translation: true,
  misuses: true,
  examples: { select: { text: true } },
} as const;

function toStudyVocab(vocab: {
  word: string;
  translation: string | null;
  misuses: string[];
  examples: Array<{ text: string }>;
}) {
  return {
    word: vocab.word,
    translation: vocab.translation,
    misuses: vocab.misuses,
    examples: vocab.examples.map((e) => e.text).filter((text) => text.trim()),
  };
}

export async function generateExercise(input: {
  userId: string;
  listId: string;
  vocabId: string;
  exerciseType: "RANDOM" | ConcreteExerciseType;
  enabledExerciseTypes?: ConcreteExerciseType[] | null;
  direction: StudyDirection;
  language: string;
  focus?: StudyFocus;
}): Promise<GeneratedExercise> {
  const vocab = await prisma.vocab.findFirst({
    where: { id: input.vocabId, userId: input.userId, listId: input.listId },
    select: vocabSelect,
  });
  if (!vocab) throw new Error("VOCAB_NOT_FOUND");

  const others = await prisma.vocab.findMany({
    where: {
      userId: input.userId,
      listId: input.listId,
      id: { not: input.vocabId },
      learnedAt: null,
    },
    select: vocabSelect,
    take: 50,
  });

  const exercise = buildExercise({
    vocab: toStudyVocab(vocab),
    others: others.map(toStudyVocab),
    exerciseType: input.exerciseType,
    enabledExerciseTypes: input.enabledExerciseTypes,
    direction: input.direction,
    language: input.language,
    focus: input.focus,
  });

  return { type: exercise.type, payload: exercise.payload as Prisma.JsonObject };
}
