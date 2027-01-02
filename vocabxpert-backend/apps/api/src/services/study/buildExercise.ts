import { speechLocaleFor, writesWithoutSpaces } from "../../lib/languages.js";
import { blankWord, findWord, isLongPhrase, splitSentence } from "./sentences.js";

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
  /** O que a pessoa mais quer praticar. */
  focus?: StudyFocus;
};

export type StudyFocus = "SPEAKING" | "LISTENING" | "READING" | "WRITING" | "BALANCED";

/** Exercícios mais próximos do que a pessoa quer conseguir fazer. */
const FOCUS_TYPES: Record<StudyFocus, readonly ConcreteExerciseType[]> = {
  SPEAKING: ["CREATE_SENTENCE", "DICTATION"],
  LISTENING: ["DICTATION"],
  READING: ["CLOZE", "CHOOSE_CORRECT_EXAMPLE"],
  WRITING: ["CREATE_SENTENCE", "WORD_ORDER"],
  BALANCED: [],
};
/** Os outros tipos continuam aparecendo, para o treino não ficar repetitivo. */
const FOCUS_CHANCE = 0.5;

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

/** Alternativas erradas, de preferência do mesmo tamanho: uma palavra entre frases entregaria a resposta. */
function pickWrong(
  { vocab, others, language }: BuildExerciseInput,
  textOf: (vocab: StudyVocab) => string
) {
  const correct = textOf(vocab);
  const isLong = isLongPhrase(vocab.word, language);
  const similar = others.filter((o) => isLongPhrase(o.word, language) === isLong);

  const picked = pickDistinct(similar.map(textOf), correct, MAX_OPTIONS - 1);
  if (picked.length === MAX_OPTIONS - 1) return picked;

  const used = new Set(picked.map(keyOf));
  const rest = others.map(textOf).filter((text) => !used.has(keyOf(text)));
  return [...picked, ...pickDistinct(rest, correct, MAX_OPTIONS - 1 - picked.length)];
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
  FLASHCARD: ({ vocab, direction, language }) => {
    // A resposta é digitada: numa frase longa, uma tradução certa quase nunca sai igual.
    if (!vocab.translation || isLongPhrase(vocab.word, language)) return null;

    const [front, back] =
      direction === "WORD_TO_TRANSLATION"
        ? [vocab.word, vocab.translation]
        : [vocab.translation, vocab.word];

    return { front, back, direction, note: null };
  },

  MULTIPLE_CHOICE_TRANSLATION: (input) => {
    const { vocab, direction } = input;
    if (!vocab.translation) return null;

    const toTranslation = direction === "WORD_TO_TRANSLATION";
    const correct = toTranslation ? vocab.translation : vocab.word;
    const wrong = pickWrong(input, (o) => (toTranslation ? (o.translation ?? "") : o.word));
    if (wrong.length === 0) return null;

    return {
      prompt: toTranslation ? vocab.word : vocab.translation,
      ...withOptions(correct, wrong),
      direction,
    };
  },

  MATCH: ({ vocab, others, language }) => {
    const isLong = (word: string) => isLongPhrase(word, language);
    // Frases longas não cabem nas duas colunas.
    if (isLong(vocab.word)) return null;

    const pairs: Array<{ word: string; translation: string }> = [];

    // A palavra estudada vem primeiro, porque é o progresso dela que será atualizado.
    for (const { word, translation } of [vocab, ...shuffle(others.filter((o) => !isLong(o.word)))]) {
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
    if (isLongPhrase(vocab.word, language)) return null;

    const hasWord = (sentence: string) => findWord(sentence, vocab.word, language) !== null;

    const [correct] = shuffle(vocab.examples.filter(hasWord));
    if (!correct) return null;

    // Todas as opções contêm a palavra; senão, bastaria procurar a única que a tem.
    const wrong = pickDistinct((vocab.misuses ?? []).filter(hasWord), correct, WRONG_EXAMPLES);
    if (wrong.length < WRONG_EXAMPLES) return null;

    return { word: vocab.word, ...withOptions(correct, wrong) };
  },

  CLOZE: (input) => {
    const { vocab, language } = input;
    const sentence = vocab.examples
      .map((e) => blankWord(e, vocab.word, language))
      // Se a palavra é a frase toda, a lacuna ficaria sem contexto.
      .find((s) => s !== null && /\p{L}/u.test(s));
    if (!sentence) return null;

    const wrong = pickWrong(input, (o) => o.word);
    if (wrong.length === 0) return null;

    return { sentence, ...withOptions(vocab.word, wrong) };
  },

  WORD_ORDER: ({ vocab, language }) => {
    // Uma frase inteira não precisa de exemplos: ela mesma é ordenada.
    const sentences = isLongPhrase(vocab.word, language) ? [vocab.word] : vocab.examples;
    const usable = sentences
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
      textToDictate: (isLongPhrase(vocab.word, language)
        ? vocab.word
        : (vocab.examples[0] ?? vocab.word)
      ).trim(),
      hintTranslation: vocab.translation,
    };
  },

  CREATE_SENTENCE: ({ vocab, language }) => {
    if (!vocab.translation || isLongPhrase(vocab.word, language)) return null;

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

function shuffleForFocus(types: readonly ConcreteExerciseType[], focus: StudyFocus) {
  const shuffled = shuffle(types);
  if (Math.random() >= FOCUS_CHANCE) return shuffled;

  const preferred = shuffled.filter((type) => FOCUS_TYPES[focus].includes(type));
  return [...preferred, ...shuffled.filter((type) => !preferred.includes(type))];
}

export function buildExercise(input: BuildExerciseInput): {
  type: ConcreteExerciseType;
  payload: Payload;
} {
  const requested =
    input.exerciseType === "RANDOM"
      ? shuffleForFocus(
          input.enabledExerciseTypes?.length
            ? input.enabledExerciseTypes
            : CONCRETE_EXERCISE_TYPES,
          input.focus ?? "BALANCED"
        )
      : [input.exerciseType];

  // Se nenhum tipo pedido servir para esta palavra, usa um que não dependa de frases.
  const candidates: ConcreteExerciseType[] = [
    ...requested,
    "MULTIPLE_CHOICE_TRANSLATION",
    "FLASHCARD",
    "DICTATION",
    "WORD_ORDER",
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
