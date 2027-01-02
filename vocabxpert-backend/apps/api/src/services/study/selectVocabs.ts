import { prisma } from "@vocabxpert/db";
import type { StudyScope } from "@vocabxpert/db";

export async function selectVocabIds(input: {
  userId: string;
  listId: string;
  scope: StudyScope;
  limit: number;
}) {
  if (input.scope === "LAST_10") {
    const vocabs = await prisma.vocab.findMany({
      where: { userId: input.userId, listId: input.listId, learnedAt: null },
      orderBy: { createdAt: "desc" },
      take: Math.min(10, input.limit),
      select: { id: true },
    });
    return vocabs.map((v: any) => v.id);
  }

  // DUE (produção): due = nextDueAt <= now + incluir sem progress (nunca estudados)
  const dueProgress = await prisma.vocabProgress.findMany({
    where: {
      userId: input.userId,
      nextDueAt: { lte: new Date() },
      vocab: { listId: input.listId, learnedAt: null },
    },
    orderBy: { nextDueAt: "asc" },
    take: input.limit,
    select: { vocabId: true },
  });

  const dueIds = dueProgress.map((p: any) => p.vocabId);
  const dueSet = new Set(dueIds);

  if (dueIds.length < input.limit) {
   const neverStudied = await prisma.vocab.findMany({
  where: {
    userId: input.userId,
    listId: input.listId,
    learnedAt: null,
    progresses: {
      none: {},
    },
  },
  orderBy: {
    createdAt: 'desc',
  },
  take: input.limit - dueIds.length,
  select: {
    id: true,
  },
});

    for (const v of neverStudied) {
      if (!dueSet.has(v.id)) dueIds.push(v.id);
    }
  }

  // ALL: completa com as que ainda não venceram, da mais próxima de vencer para a mais distante.
  // Assim, numa lista maior que o limite, cada sessão avança para outras palavras.
  if (input.scope === "ALL" && dueIds.length < input.limit) {
    const notDue = await prisma.vocabProgress.findMany({
      where: {
        userId: input.userId,
        vocabId: { notIn: dueIds },
        vocab: { listId: input.listId, learnedAt: null },
      },
      orderBy: { nextDueAt: "asc" },
      take: input.limit - dueIds.length,
      select: { vocabId: true },
    });
    dueIds.push(...notDue.map((p: any) => p.vocabId));
  }

  return dueIds;
}