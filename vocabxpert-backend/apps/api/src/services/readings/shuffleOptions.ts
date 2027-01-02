import type { ReadingQuestion } from "./types.js";

/** Embaralha as opções e informa onde ficou a correta. */
export function shuffleOptions({ question, options }: ReadingQuestion) {
  const shuffled = options.map((option, index) => ({ option, index }));

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return {
    question,
    options: shuffled.map(({ option }) => option),
    correctIndex: shuffled.findIndex(({ index }) => index === 0),
  };
}
