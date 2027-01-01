import { speechLocaleFor, writesWithoutSpaces } from "../../lib/languages.js";
import { blankWord, findWord, splitSentence } from "./sentences.js";

export const CONCRETE_EXERCISE_TYPES = [
  "MULTIPLE_CHOICE_TRANSLATION",
  "CREATE_SENTENCE",
  "CLOZE",
  "FLASHCARD",
  "MATCH",
  "DICTATION",
  "CHOOSE_CORRECT_EXAMPLE",
  "WORD_ORDER",
] as const;

export type ConcreteExerciseType = (typeof CONCRETE_EXERCISE_TYPES)[number];
export type StudyDirection = "WORD_TO_TRANSLATION" | "TRANSLATION_TO_WORD";

export type StudyVocab = {
  word: string;
  translation: string | null;
  examples: string[];
  /** Frases que contêm a palavra, mas com o uso errado. */
  misuses?: string[];
};

export type BuildExerciseInput = {
  vocab: StudyVocab;
  /** Outras palavras da mesma lista, portanto do mesmo idioma. */
  others: StudyVocab[];
  exerciseType: "RANDOM" | ConcreteExerciseType;
  enabledExerciseTypes?: ConcreteExerciseType[] | null;
  direction: StudyDirection;
  language: string;
};

type Payload = Record<string, unknown>;
type Builder = (input: BuildExerciseInput) => Payload | null;

const MAX_OPTIONS = 4;
export const WRONG_EXAMPLES = 2;
const MIN_WORD_ORDER_TOKENS = 3;

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const keyOf = (text: string) => text.trim().normalize("NFC").toLowerCase();

/** Embaralha e remove repetidos, inclusive os iguais a `exclude`. */
function pickDistinct(pool: string[], exclude: string, count: number) {
  const seen = new Set([keyOf(exclude), ""]);
  const picked: string[] = [];

  for (const item of shuffle(pool)) {
    if (picked.length === count) break;
    if (seen.has(keyOf(item))) continue;
    seen.add(keyOf(item));
    picked.push(item);
  }

  return picked;
}

function withOptions(correct: string, wrong: string[]) {
  const options = shuffle([correct, ...wrong]);
  return { options, correctIndex: options.indexOf(correct) };
}

/**
 * Cada função devolve null quando a palavra não tem o que o exercício precisa.
 * Nunca completamos com frases prontas: elas estariam no idioma errado.
 */
const builders: Record<ConcreteExerciseType, Builder> = {
  FLASHCARD: ({ vocab, direction }) => {
    if (!vocab.translation) return null;

    const [front, back] =
      direction === "WORD_TO_TRANSLATION"
        ? [vocab.word, vocab.translation]
        : [vocab.translation, vocab.word];

    return { front, back, direction, note: null };
  },

  MULTIPLE_CHOICE_TRANSLATION: ({ vocab, others, direction }) => {
    if (!vocab.translation) return null;

    const toTranslation = direction === "WORD_TO_TRANSLATION";
    const correct = toTranslation ? vocab.translation : vocab.word;
    const pool = others.map((o) => (toTranslation ? o.translation ?? "" : o.word));
    const wrong = pickDistinct(pool, correct, MAX_OPTIONS - 1);
    if (wrong.length === 0) return null;

    return {
      prompt: toTranslation ? vocab.word : vocab.translation,
      ...withOptions(correct, wrong),
      direction,
    };
  },

  MATCH: ({ vocab, others }) => {
    const pairs: Array<{ word: string; translation: string }> = [];

    // A palavra estudada vem primeiro, porque é o progresso dela que será atualizado.
    for (const { word, translation } of [vocab, ...shuffle(others)]) {
      if (pairs.length === MAX_OPTIONS) break;
      if (!translation) {
        if (pairs.length === 0) return null;
        continue;
      }

      const repeated = pairs.some(
        (p) => keyOf(p.word) === keyOf(word) || keyOf(p.translation) === keyOf(translation)
      );
      if (!repeated) pairs.push({ word, translation });
    }

    if (pairs.length < 2) return null;

    return {
      pairs,
      left: shuffle(pairs.map((p) => p.word)),
      right: shuffle(pairs.map((p) => p.translation)),
    };
  },

  CHOOSE_CORRECT_EXAMPLE: ({ vocab, language }) => {
    const hasWord = (sentence: string) => findWord(sentence, vocab.word, language) !== null;

    const [correct] = shuffle(vocab.examples.filter(hasWord));
    if (!correct) return null;

    // Todas as opções contêm a palavra; senão, bastaria procurar a única que a tem.
    const wrong = pickDistinct((vocab.misuses ?? []).filter(hasWord), correct, WRONG_EXAMPLES);
    if (wrong.length < WRONG_EXAMPLES) return null;

    return { word: vocab.word, ...withOptions(correct, wrong) };
  },

  CLOZE: ({ vocab, others, language }) => {
    const sentence = vocab.examples
      .map((e) => blankWord(e, vocab.word, language))
      .find((s) => s !== null);
    if (!sentence) return null;

    const wrong = pickDistinct(others.map((o) => o.word), vocab.word, MAX_OPTIONS - 1);
    if (wrong.length === 0) return null;

    return { sentence, ...withOptions(vocab.word, wrong) };
  },

  WORD_ORDER: ({ vocab, language }) => {
    const usable = vocab.examples
      .map((sentence) => ({ sentence, tokens: splitSentence(sentence, language) }))
      .filter(({ tokens }) => tokens.length >= MIN_WORD_ORDER_TOKENS);
    const chosen =
      usable.find(({ sentence }) => findWord(sentence, vocab.word, language)) ?? usable[0];
    if (!chosen) return null;

    return {
      tokens: shuffle(chosen.tokens),
      orderedTokens: chosen.tokens,
      targetSentence: chosen.sentence,
      mustIncludeWord: vocab.word,
    };
  },

  DICTATION: ({ vocab, language }) => {
    const locale = speechLocaleFor(language);
    if (!locale) return null;

    return {
      language: "target",
      locale,
      textToDictate: (vocab.examples[0] ?? vocab.word).trim(),
      hintTranslation: vocab.translation,
    };
  },

  CREATE_SENTENCE: ({ vocab, language }) => {
    if (!vocab.translation) return null;

    return {
      word: vocab.word,
      translation: vocab.translation,
      constraints: {
        language: "target",
        // Sem espaços entre as palavras, o aluno não tem como contar o mínimo.
        minWords: writesWithoutSpaces(language) ? 0 : 6,
        mustIncludeWord: true,
        forbidNativeLanguage: true,
      },
    };
  },
};

export function buildExercise(input: BuildExerciseInput): {
  type: ConcreteExerciseType;
  payload: Payload;
} {
  const requested =
    input.exerciseType === "RANDOM"
      ? shuffle(
          input.enabledExerciseTypes?.length
            ? input.enabledExerciseTypes
            : CONCRETE_EXERCISE_TYPES
        )
      : [input.exerciseType];

  // Se nenhum tipo pedido servir para esta palavra, usa um que não dependa de frases.
  const candidates: ConcreteExerciseType[] = [
    ...requested,
    "MULTIPLE_CHOICE_TRANSLATION",
    "FLASHCARD",
    "DICTATION",
  ];

  for (const type of candidates) {
    const payload = builders[type](input);
    if (payload) return { type, payload };
  }

  // Palavra sem tradução em um idioma sem voz conhecida.
  return {
    type: "FLASHCARD",
    payload: {
      front: input.vocab.word,
      back: null,
      note: "Missing translation. Please enrich this word.",
    },
  };
}
