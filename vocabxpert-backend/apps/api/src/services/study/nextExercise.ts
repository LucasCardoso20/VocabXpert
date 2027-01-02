// apps/api/src/services/study/nextExercise.ts

import { ExerciseType, Prisma, prisma } from "@vocabxpert/db";
import { generateExercise, type GeneratedExercise } from "./generateExercise.js";
import { prepareMisuses } from "./prepareMisuses.js";
import { CONCRETE_EXERCISE_TYPES } from "./buildExercise.js";

function parseStrings(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

function normalizeDirection(v: unknown) {
  return v === "TRANSLATION_TO_WORD" ? "TRANSLATION_TO_WORD" : "WORD_TO_TRANSLATION";
}

export async function createNextExerciseForSession(input: { sessionId: string; userId: string }) {
  const session = await prisma.studySession.findFirst({
    where: { id: input.sessionId, userId: input.userId },
    select: {
      id: true,
      listId: true,
      list: { select: { learningLanguage: { select: { language: true, level: true, focus: true } } } },
      exerciseType: true,
      enabledExerciseTypes: true,
      direction: true,
      vocabIds: true,
      currentIndex: true,
      finishedAt: true,
    },
  });

  if (!session) return { kind: "NOT_FOUND" as const };

  const user = await prisma.user.findUnique({
  where: { id: input.userId },
  select: {
    targetLanguage: true,
    level: true,
  },
});

if (!user) {
  throw new Error("USER_NOT_FOUND");
}

  if (session.finishedAt) {
    console.info({ sessionId: session.id, finishedAt: session.finishedAt }, "Session already finished."); // ✅ Log
    return { kind: "DONE" as const, exercise: null };
  }

  const vocabIds = parseStrings(session.vocabIds);

  // Pula palavras apagadas, movidas para outra lista ou aprendidas depois que a sessão começou.
  // A primeira pode já estar aprendida: é o "Praticar Palavra", pedido para ela.
  const available = new Set(
    (
      await prisma.vocab.findMany({
        where: {
          id: { in: vocabIds },
          userId: input.userId,
          listId: session.listId,
          ...(session.currentIndex > 0 && { learnedAt: null }),
        },
        select: { id: true },
      })
    ).map((v) => v.id)
  );
  let index = session.currentIndex;
  while (index < vocabIds.length && !available.has(vocabIds[index])) index++;

  if (index >= vocabIds.length) {
    const now = new Date();
    const updatedSession = await prisma.studySession.update({
      where: { id: session.id },
      data: { finishedAt: now },
    });
    console.info({ sessionId: session.id, finishedAt: updatedSession.finishedAt }, "Session marked as finished."); // ✅ Log
    return { kind: "DONE" as const, exercise: null };
  }

  const vocabId = vocabIds[index];

  // O idioma é o da lista estudada, não o que estiver ativo no perfil.
  const { language, level } = session.list.learningLanguage ?? {
    language: user.targetLanguage,
    level: user.level,
  };

  const enabledTypes = parseStrings(session.enabledExerciseTypes);
  const possibleTypes: readonly string[] =
    session.exerciseType !== "RANDOM"
      ? [session.exerciseType]
      : enabledTypes.length > 0
        ? enabledTypes
        : CONCRETE_EXERCISE_TYPES;

  if (possibleTypes.includes("CHOOSE_CORRECT_EXAMPLE")) {
    await prepareMisuses({
      vocabIds: vocabIds.slice(index).filter((id) => available.has(id)),
      language,
      level,
      waitForFirst: possibleTypes.length === 1,
    });
  }

  const gen: GeneratedExercise = await generateExercise({
  userId: input.userId,
  listId: session.listId,
  vocabId,
  exerciseType: session.exerciseType as ExerciseType,
  direction: normalizeDirection(session.direction),
  enabledExerciseTypes: session.enabledExerciseTypes as any,
  language,
  focus: session.list.learningLanguage?.focus,
});

  const exercise = await prisma.studyExercise.create({
    data: {
      sessionId: session.id,
      userId: input.userId,
      vocabId,
      type: gen.type,
      payload: gen.payload as any,
    },
    select: {
      id: true,
      sessionId: true,
      userId: true,
      vocabId: true,
      type: true,
      payload: true,
      createdAt: true,
    },
  });

  await prisma.studySession.update({
    where: { id: session.id },
    data: { currentIndex: index + 1 },
  });

  return { kind: "OK" as const, exercise };
}