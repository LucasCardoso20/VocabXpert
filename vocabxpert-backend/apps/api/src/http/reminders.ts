import { z } from "zod";

export const ReminderWordsResponseSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().uuid(),
      word: z.string(),
      translation: z.string(),
      examples: z.array(z.string()),
      createdAt: z.string().or(z.date()),
    })
  ),
});
