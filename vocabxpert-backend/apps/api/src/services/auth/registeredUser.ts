import { prisma } from "@vocabxpert/db";

export async function findRegisteredUser(firebaseUid: string) {
  const user = await prisma.user.findUnique({
    where: { firebaseUid },
    select: {
      id: true,
      activeLearningLanguageId: true,
      lists: {
        where: { isDefault: true },
        orderBy: { createdAt: "asc" },
        select: { id: true, learningLanguageId: true },
      },
    },
  });

  if (!user) return null;

  const defaultList =
    user.lists.find(
      (list) => list.learningLanguageId === user.activeLearningLanguageId
    ) ?? user.lists[0];

  return { userId: user.id, defaultListId: defaultList?.id ?? null };
}

/**
 * O e-mail é só informativo: quem identifica a conta é o firebaseUid.
 * Se outro usuário já o tem (conta do Firebase apagada e recriada), fica nulo.
 */
export async function availableEmail(email: string | null) {
  if (!email) return null;

  const owner = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  return owner ? null : email;
}
