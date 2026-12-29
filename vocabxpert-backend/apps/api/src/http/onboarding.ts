import { z } from "zod";
import { canonicalLanguageCode } from "../lib/languages.js";

export const OnboardingBodySchema = z.object({
  nativeLanguage: z.string().min(1).transform(canonicalLanguageCode),
  userName: z.string().trim().min(1).max(80).optional(),
  targetLanguage: z.string().min(1).transform(canonicalLanguageCode),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  interests: z.array(z.string().min(1)),
  customInterests: z.array(z.string().min(1)).default([]),
  seedInitialVocabs: z.boolean().optional(),
});

export const OnboardingResponseSchema = z.object({
  userId: z.string().min(1),
  defaultListId: z.string().min(1),
});