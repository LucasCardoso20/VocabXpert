import { buildExercise, type BuildExerciseInput, type StudyVocab } from '../buildExercise.ts';
import { blankWord, findWord, splitSentence } from '../sentences.ts';
import { evaluateExerciseDeterministic } from '../evaluateExercise.deterministic.ts';
import { parseMisuses } from '../../ai/misuses.gemini.ts';
import { canonicalLanguageCode, languageCodeVariants } from '../../../lib/languages.ts';

const vocab = (word: string, translation: string | null, ...examples: string[]): StudyVocab => ({
  word,
  translation,
  examples,
});

const spanish = {
  vocab: {
    ...vocab('perro', 'cachorro', 'Mi perro duerme en casa.'),
    misuses: ['Abre la perro, por favor.', 'Ayer perro muy tarde.', 'Hoy hace mucho perro.'],
  },
  others: [
    vocab('gato', 'gato', 'El gato bebe leche.'),
    vocab('casa', 'casa', 'Vivo cerca del parque.'),
    vocab('libro', 'livro', 'Leo un libro nuevo.'),
  ],
  direction: 'WORD_TO_TRANSLATION' as const,
  language: 'es',
};

const build = (input: Partial<BuildExerciseInput>) =>
  buildExercise({ ...spanish, exerciseType: 'RANDOM', ...input }) as {
    type: string;
    payload: any;
  };

describe('idiomas', () => {
  it('reconhece os códigos antigos do cadastro', () => {
    expect(canonicalLanguageCode('jp')).toBe('ja');
    expect(canonicalLanguageCode('CN')).toBe('zh');
    expect(canonicalLanguageCode('Inglês')).toBe('en');
    expect(canonicalLanguageCode('sv')).toBe('sv');
    expect(languageCodeVariants('ja')).toContain('jp');
  });
});

describe('frases', () => {
  it('só encontra a palavra inteira', () => {
    expect(findWord('The cat is there.', 'he', 'en')).toBeNull();
    expect(blankWord('The cat saw he.', 'he', 'en')).toBe('The cat saw ____.');
    expect(blankWord("Je bois de l'eau.", 'eau', 'fr')).toBe("Je bois de l'____.");
  });

  it('aceita partículas coladas em coreano', () => {
    expect(blankWord('나는 사과를 먹어요.', '사과', 'ko')).toBe('나는 ____를 먹어요.');
  });

  it('respeita os limites das palavras em japonês e chinês', () => {
    expect(blankWord('私は学生です。', '学生', 'ja')).toBe('私は____です。');
    expect(findWord('人間は考える。', '人', 'ja')).toBeNull();
    expect(blankWord('我喜欢喝咖啡。', '咖啡', 'zh')).toBe('我喜欢喝____。');
  });

  it('divide frases sem espaços', () => {
    const tokens = splitSentence('私は学生です。', 'ja');
    expect(tokens.length).toBeGreaterThanOrEqual(3);
    expect(tokens.join('')).toBe('私は学生です。');
    expect(splitSentence('Mi perro duerme.', 'es')).toEqual(['Mi', 'perro', 'duerme.']);
  });
});

describe('buildExercise', () => {
  it.each(['CLOZE', 'CHOOSE_CORRECT_EXAMPLE', 'WORD_ORDER'] as const)(
    '%s usa só frases da própria lista',
    (exerciseType) => {
      const { type, payload } = build({ exerciseType });
      const known = [spanish.vocab, ...spanish.others].flatMap((v) => v.examples);

      expect(type).toBe(exerciseType);
      if (type === 'CLOZE') expect(payload.sentence).toBe('Mi ____ duerme en casa.');
      if (type === 'WORD_ORDER') expect(known).toContain(payload.targetSentence);
      if (type === 'CHOOSE_CORRECT_EXAMPLE') {
        expect(payload.options).toHaveLength(3);
        for (const option of payload.options) expect(findWord(option, 'perro', 'es')).not.toBeNull();
        expect(payload.options[payload.correctIndex]).toBe('Mi perro duerme en casa.');
      }
    }
  );

  it.each(['CLOZE', 'CHOOSE_CORRECT_EXAMPLE', 'WORD_ORDER'] as const)(
    '%s vira múltipla escolha quando a palavra não tem exemplo',
    (exerciseType) => {
      const { type } = build({ exerciseType, vocab: vocab('perro', 'cachorro') });
      expect(type).toBe('MULTIPLE_CHOICE_TRANSLATION');
    }
  );

  it('CHOOSE_CORRECT_EXAMPLE nunca mostra uma opção sem a palavra', () => {
    const only = (misuses: string[]) =>
      build({ exerciseType: 'CHOOSE_CORRECT_EXAMPLE', vocab: { ...spanish.vocab, misuses } }).type;

    expect(only([])).toBe('MULTIPLE_CHOICE_TRANSLATION');
    expect(only(['Hoy hace mucho perro.', 'El gato bebe leche.'])).toBe('MULTIPLE_CHOICE_TRANSLATION');
  });

  it('termina com listas pequenas ou traduções repetidas', () => {
    const others = [vocab('gato', 'gato'), vocab('felino', 'Gato')];
    const { payload } = build({ exerciseType: 'MULTIPLE_CHOICE_TRANSLATION', others });
    expect(payload.options).toHaveLength(2);

    expect(build({ exerciseType: 'MULTIPLE_CHOICE_TRANSLATION', others: [] }).type).toBe('FLASHCARD');
    expect(build({ exerciseType: 'MATCH', others: [] }).type).toBe('FLASHCARD');
  });

  it('MATCH sempre inclui a palavra estudada', () => {
    const others = Array.from({ length: 30 }, (_, i) => vocab(`w${i}`, `t${i}`));
    const { payload } = build({ exerciseType: 'MATCH', others });
    expect(payload.pairs).toHaveLength(4);
    expect(payload.left).toContain('perro');
  });

  it('palavra sem tradução ainda gera um exercício que pode ser corrigido', () => {
    const { type, payload } = build({ exerciseType: 'FLASHCARD', vocab: vocab('perro', null) });
    expect(type).toBe('DICTATION');
    expect(payload.locale).toBe('es-ES');
  });

  it('define a voz do ditado para os códigos antigos', () => {
    expect(build({ exerciseType: 'DICTATION', language: 'jp' }).payload.locale).toBe('ja-JP');
    expect(build({ exerciseType: 'DICTATION', language: 'cn' }).payload.locale).toBe('zh-CN');
  });
});

describe('frases com uso errado', () => {
  it('descarta as que não têm a palavra, as repetidas e as iguais ao exemplo certo', () => {
    const answer = [
      {
        id: 1,
        sentences: ['Hoy hace mucho perro.', 'hoy hace mucho perro.', 'Los perros ladran.', 'Mi perro duerme en casa.']
          .map((sentence) => ({ reason: '', sentence })),
      },
    ];
    const words = [spanish.others[0], spanish.vocab];

    expect(parseMisuses('```json\n' + JSON.stringify(answer) + '\n```', words, 'es')).toEqual([
      [],
      ['Hoy hace mucho perro.'],
    ]);
  });
});

describe('correção em idiomas sem espaços', () => {
  const evaluate = (type: string, payload: unknown, userResponse: unknown) =>
    evaluateExerciseDeterministic({
      type,
      payload,
      userResponse,
      expected: { word: '学生', translation: 'estudante' },
      direction: 'WORD_TO_TRANSLATION',
    })?.verdict;

  it('WORD_ORDER aceita a ordem certa e recusa a errada', () => {
    const { payload } = build({
      exerciseType: 'WORD_ORDER',
      language: 'ja',
      vocab: vocab('学生', 'estudante', '私は学生です。'),
    });
    expect(evaluate('WORD_ORDER', payload, { tokens: payload.orderedTokens })).toBe('CORRECT');
    expect(
      evaluate('WORD_ORDER', payload, { tokens: [...payload.orderedTokens].reverse() })
    ).toBe('INCORRECT');
  });

  it('DICTATION ignora pontuação e espaços só em japonês e chinês', () => {
    const ja = { textToDictate: 'はい、私は学生です。', locale: 'ja-JP' };
    expect(evaluate('DICTATION', ja, { text: 'はい私は学生です' })).toBe('CORRECT');

    const en = { textToDictate: 'a part of it', locale: 'en-US' };
    expect(evaluate('DICTATION', en, { text: 'apart of it' })).toBe('INCORRECT');
  });
});

describe('frases longas salvas da leitura', () => {
  const phrase = vocab('Mi perro duerme en casa por la noche.', 'Meu cachorro dorme em casa à noite.');
  const other = vocab('Mañana vamos a la playa con Ana.', 'Amanhã vamos à praia com a Ana.');

  it('só usa exercícios que fazem sentido para uma frase', () => {
    const allowed = ['MULTIPLE_CHOICE_TRANSLATION', 'WORD_ORDER', 'DICTATION'];
    for (let i = 0; i < 40; i++) expect(allowed).toContain(build({ vocab: phrase }).type);
    expect(build({ vocab: phrase, others: [], exerciseType: 'FLASHCARD' }).type).toBe('DICTATION');
  });

  it('ordena e dita a própria frase', () => {
    expect(build({ vocab: phrase, exerciseType: 'WORD_ORDER' }).payload.targetSentence).toBe(phrase.word);
    expect(build({ vocab: phrase, exerciseType: 'DICTATION' }).payload.textToDictate).toBe(phrase.word);
  });

  it('não mistura frases com palavras quando há opções parecidas', () => {
    const { payload } = build({
      others: [...spanish.others, other],
      exerciseType: 'MULTIPLE_CHOICE_TRANSLATION',
    });
    expect(payload.options).not.toContain(other.translation);
    const pairs = build({ others: [other, ...spanish.others], exerciseType: 'MATCH' }).payload.pairs;
    expect(pairs.map((p: any) => p.word)).not.toContain(other.word);
  });

  it('não deixa uma lacuna sem contexto', () => {
    const short = vocab('Me gusta.', 'Eu gosto.', 'Me gusta.');
    expect(build({ vocab: short, exerciseType: 'CLOZE' }).type).not.toBe('CLOZE');
  });
});

describe('foco da pessoa', () => {
  it('faz aparecer mais o exercício ligado a ele, sem excluir os outros', () => {
    const types = Array.from({ length: 400 }, () => build({ focus: 'LISTENING' }).type);
    const dictations = types.filter((type) => type === 'DICTATION').length;
    // Sem foco, seriam cerca de 1 em 8; com foco, pouco mais da metade.
    expect(dictations).toBeGreaterThan(160);
    expect(new Set(types).size).toBeGreaterThan(4);
  });
});
