import { prisma } from "@vocabxpert/db";
import { canonicalLanguageCode } from "./languages.js";

export async function getActiveLearningLanguage(userId: string) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      activeLearningLanguageId: true,
      activeLearningLanguage: {
        select: {
          id: true,
          language: true,
          level: true,
          goal: true,
          goalTopics: true,
          focus: true,
        },
      },
    },
  });

  if (!user?.activeLearningLanguageId || !user.activeLearningLanguage) {
    return null;
  }

  return {
    ...user.activeLearningLanguage,
    language: canonicalLanguageCode(user.activeLearningLanguage.language),
  };
}