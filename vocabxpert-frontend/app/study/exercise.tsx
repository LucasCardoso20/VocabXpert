// app/study/exercise.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Speech from 'expo-speech';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { radio } from '../../src/theme/radio';
import {
  ensureStudySessionStats,
  finishStudySessionStats,
  registerStudyAttempt,
  registerStudySkip
} from '@/src/screens/study/services/studyStatsService';
import {
  fetchNextStudyExercise,
  fetchStudySessionProgress,
  finishStudySession,
  getCachedInitialStudyExercise,
  removeCachedInitialStudyExercise,
  submitStudyAttempt,
  type StudyExercise,
  type SubmitAttemptResponse,
  type Issue,
} from '../../src/screens/study/services/studyService';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Vox from '@/src/components/brand/Vox';
import Button from '@/src/components/ui/Button';
import { IconButton } from '@/src/components/ui/ScreenHeader';
import StatusView from '@/src/components/ui/StatusView';
import { fonts } from '@/src/theme/typography';
import { getDateLocale } from '@/src/i18n/i18n';

type ChoicePayload = {
  prompt?: string;
  sentence?: string;
  word?: string;
  options?: string[];
  correctIndex?: number;
  direction?: string;
};

type FlashcardPayload = {
  front?: string;
  back?: string | null;
  direction?: string;
  note?: string | null;
};

type WordOrderPayload = {
  tokens?: string[];
  orderedTokens?: string[];
  targetSentence?: string;
  mustIncludeWord?: string;
};

type WordOrderToken = {
  id: string;
  value: string;
};

type MatchPayload = {
  left?: string[];
  right?: string[];
  pairs?: Array<{
    word: string;
    translation: string;
  }>;
};

type MatchSelection = {
  word: string;
  translation: string;
};

type DictationPayload = {
  language?: string;
  locale?: string;
  textToDictate?: string;
  hintTranslation?: string;
};

type CreateSentencePayload = {
  word?: string;
  translation?: string | null;
  constraints?: {
    language?: string;
    minWords?: number;
    mustIncludeWord?: boolean;
    forbidNativeLanguage?: boolean;
  };
};

type TranslateFn = (key: string, options?: Record<string, unknown>) => string;

function createWordOrderTokens(tokens: string[]): WordOrderToken[] {
  return tokens.map((value, index) => ({
    id: `${index}-${value}`,
    value,
  }));
}

type ChoiceExerciseType =
  | 'MULTIPLE_CHOICE_TRANSLATION'
  | 'CLOZE'
  | 'CHOOSE_CORRECT_EXAMPLE';

function isChoiceExercise(
  type: StudyExercise['type']
): type is ChoiceExerciseType {
  return (
    type === 'MULTIPLE_CHOICE_TRANSLATION' ||
    type === 'CLOZE' ||
    type === 'CHOOSE_CORRECT_EXAMPLE'
  );
}

/** Acima disto o enunciado é uma frase, e a letra grande ocuparia a tela toda. */
const LONG_PROMPT = 40;

function getChoiceInstruction(type: ChoiceExerciseType, t: TranslateFn) {
  if (type === 'MULTIPLE_CHOICE_TRANSLATION') {
    return t('study.exercise.choiceInstruction.multipleChoice');
  }

  if (type === 'CLOZE') {
    return t('study.exercise.choiceInstruction.cloze');
  }

  return t('study.exercise.choiceInstruction.chooseExample');
}

function getChoicePrompt(
  type: ChoiceExerciseType,
  payload: ChoicePayload | null,
  t: TranslateFn
) {
  if (type === 'MULTIPLE_CHOICE_TRANSLATION') {
    return payload?.prompt ?? t('study.exercise.choicePrompt.wordUnavailable');
  }

  if (type === 'CLOZE') {
    return payload?.sentence ?? t('study.exercise.choicePrompt.sentenceUnavailable');
  }

  if (payload?.word) {
    return t('study.exercise.choicePrompt.chooseExampleWithWord', { word: payload.word });
  }

  return t('study.exercise.choicePrompt.chooseExampleDefault');
}

function getExerciseLabel(type: StudyExercise['type'], t: TranslateFn) {
  if (type === 'FLASHCARD') return t('study.exercise.label.flashcard');

  if (type === 'MULTIPLE_CHOICE_TRANSLATION') {
    return t('study.exercise.label.multipleChoice');
  }

  if (type === 'CLOZE') {
    return t('study.exercise.label.cloze');
  }

  if (type === 'CHOOSE_CORRECT_EXAMPLE') {
    return t('study.exercise.label.chooseExample');
  }

  if (type === 'WORD_ORDER') {
    return t('study.exercise.label.wordOrder');
  }

  if (type === 'MATCH') {
    return t('study.exercise.label.match');
  }

  if (type === 'DICTATION') {
    return t('study.exercise.label.dictation');
  }

  if (type === 'CREATE_SENTENCE') {
  return t('study.exercise.label.createSentence');
}

  return t('study.exercise.label.default');
}

function getVerdictTitle(verdict: SubmitAttemptResponse['verdict'], t: TranslateFn) {
  if (verdict === 'CORRECT') return t('study.exercise.verdict.correct');
  if (verdict === 'PARTIAL') return t('study.exercise.verdict.partial');
  if (verdict === 'INCORRECT') return t('study.exercise.verdict.incorrect');
  return t('study.exercise.verdict.unavailable');
}

function normalizeWordOrderToken(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function formatNextReviewDate(dateValue: string | null, t: TranslateFn) {
  if (!dateValue) {
    return t('study.exercise.nextReview.pending');
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return t('study.exercise.nextReview.invalid');
  }

  return date.toLocaleDateString(getDateLocale(), {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function getExerciseDirection(exercise: StudyExercise | null) {
  if (!exercise || typeof exercise.payload !== 'object' || !exercise.payload) {
    return null;
  }

  const payload = exercise.payload as { direction?: string };

  return payload.direction ?? null;
}

function getDirectionLabel(direction: string | null, t: TranslateFn) {
  if (direction === 'WORD_TO_TRANSLATION') {
    return t('study.exercise.direction.wordToTranslation');
  }

  if (direction === 'TRANSLATION_TO_WORD') {
    return t('study.exercise.direction.translationToWord');
  }

  return null;
}

export default function ExerciseScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{
    sessionId?: string | string[];
    /** Presente quando o estudo começou na tela de uma lista. */
    listId?: string;
  }>();
  const { listId } = params;
  const sessionId = Array.isArray(params.sessionId)
    ? params.sessionId[0]
    : params.sessionId;

  const leaveSession = useCallback(() => {
    if (listId) {
      router.dismissTo({ pathname: '/lists/[listId]', params: { listId } });
    } else if (router.canGoBack()) {
      // Volta para onde a sessão começou: o início, um treino ou uma palavra.
      router.back();
    } else {
      router.replace('/');
    }
  }, [listId, router]);

  const [loading, setLoading] = useState(true);
  const [loadingNext, setLoadingNext] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [exercise, setExercise] = useState<StudyExercise | null>(null);
  const [attempt, setAttempt] = useState<SubmitAttemptResponse | null>(null);
  const [finished, setFinished] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  const directionLabel = getDirectionLabel(getExerciseDirection(exercise), t);

  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(
    null
  );

  const [wordOrderAvailableTokens, setWordOrderAvailableTokens] = useState<
    WordOrderToken[]
  >([]);

  const [wordOrderAnswerTokens, setWordOrderAnswerTokens] = useState<
    WordOrderToken[]
  >([]);

  const [selectedMatchWord, setSelectedMatchWord] = useState<string | null>(
  null
);

const [matchSelections, setMatchSelections] = useState<MatchSelection[]>([]);

  const [flashcardAnswer, setFlashcardAnswer] = useState('');
const [dictationAnswer, setDictationAnswer] = useState('');
const [dictationRate, setDictationRate] = useState<0.62 | 0.82>(0.82);
const [createdSentence, setCreatedSentence] = useState('');
  const loadInitialExercise = useCallback(async () => {
    if (!sessionId) {
      setError(t('study.exercise.errors.sessionNotFound'));
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      /**
       * Não chamamos /next automaticamente quando o cache está vazio.
       *
       * Isso evita pular o primeiro exercício caso o usuário entre
       * diretamente nesta tela por engano.
       */
      const cachedExercise = await getCachedInitialStudyExercise(sessionId);

      if (!cachedExercise) {
        setError(
          t('study.exercise.errors.initialExerciseNotFound')
        );
        return;
      }

      setExercise(cachedExercise);
      setAttempt(null);
      setFinished(false);
      setSelectedOptionIndex(null);
      setFlashcardAnswer('');
      setDictationAnswer('');
      setCreatedSentence('');
    } catch (err: any) {
      console.error(
        '[ExerciseScreen] load initial error:',
        err?.response?.data ?? err?.message ?? err
      );

      setError(t('study.exercise.errors.loadExerciseFailed'));
    } finally {
      setLoading(false);
    }
  }, [sessionId, t]);

  useEffect(() => {
    const initializeStudySession = async () => {
      if (sessionId) {
        try {
          /**
           * Cria as estatísticas locais desta sessão somente
           * se elas ainda não existirem.
           *
           * Não apaga nem reinicia estatísticas existentes.
           */
          await ensureStudySessionStats(sessionId);
        } catch (err) {
          /**
           * Não impedimos o exercício de carregar se, por algum
           * motivo, o armazenamento local das estatísticas falhar.
           */
          console.warn(
            '[ExerciseScreen] failed to initialize session stats:',
            err
          );
        }
      }

      /**
       * Mantém sua lógica atual: carrega o primeiro exercício
       * salvo no cache da sessão.
       */
      await loadInitialExercise();

      if (sessionId) {
        // Sem esta resposta, a sessão segue igual, só que sem a barra de progresso.
        fetchStudySessionProgress(sessionId)
          .then(setProgress)
          .catch(() => undefined);
      }
    };

    void initializeStudySession();
  }, [loadInitialExercise, sessionId]);

  const choicePayload = useMemo<ChoicePayload | null>(() => {
    if (!exercise || !isChoiceExercise(exercise.type)) {
      return null;
    }

    return exercise.payload as ChoicePayload;
  }, [exercise]);

  const flashcardPayload = useMemo(() => {
    if (exercise?.type !== 'FLASHCARD') {
      return null;
    }

    return exercise.payload as FlashcardPayload;
  }, [exercise]);

  const wordOrderPayload = useMemo<WordOrderPayload | null>(() => {
    if (exercise?.type !== 'WORD_ORDER') {
      return null;
    }

    return exercise.payload as WordOrderPayload;
  }, [exercise]);

  const matchPayload = useMemo<MatchPayload | null>(() => {
  if (exercise?.type !== 'MATCH') {
    return null;
  }

  return exercise.payload as MatchPayload;
}, [exercise]);

const dictationPayload = useMemo<DictationPayload | null>(() => {
  if (exercise?.type !== 'DICTATION') {
    return null;
  }

  return exercise.payload as DictationPayload;
}, [exercise]);

  const correctWordOrderTokens = useMemo(() => {
  // Em japonês e chinês a frase não tem espaços, então o servidor envia os blocos.
  if (wordOrderPayload?.orderedTokens) {
    return wordOrderPayload.orderedTokens;
  }

  const targetSentence = wordOrderPayload?.targetSentence;

  if (!targetSentence) {
    return [];
  }

  return targetSentence
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);
}, [wordOrderPayload]);

const createSentencePayload = useMemo<CreateSentencePayload | null>(() => {
  if (exercise?.type !== 'CREATE_SENTENCE') {
    return null;
  }

  return exercise.payload as CreateSentencePayload;
}, [exercise]);

const speakDictation = useCallback(
  async (rate: number) => {
    const text = dictationPayload?.textToDictate?.trim();
    const locale = dictationPayload?.locale?.trim();

    if (!text) {
      setError(t('study.exercise.errors.dictationTextMissing'));
      return;
    }

    if (!locale) {
      setError(
        t('study.exercise.errors.dictationLocaleMissing')
      );
      return;
    }

    try {
      await Speech.stop();

      Speech.speak(text, {
        language: locale,
        rate,
        pitch: 1,
      });
    } catch (err) {
      console.warn('[ExerciseScreen] dictation speech error:', err);

      setError(t('study.exercise.errors.dictationPlaybackFailed'));
    }
  },
  [dictationPayload, t]
);

const playDictation = useCallback(async () => {
  await speakDictation(dictationRate);
}, [dictationRate, speakDictation]);

useEffect(() => {
  if (exercise?.type !== 'DICTATION') {
    return;
  }

  setDictationAnswer('');
  setDictationRate(0.82);

  /**
   * O áudio automático sempre inicia em velocidade normal.
   * Este efeito só roda quando um NOVO exercício de ditado é aberto.
   */
  const timeoutId = setTimeout(() => {
    void speakDictation(0.82);
  }, 250);

  return () => {
    clearTimeout(timeoutId);
  };
}, [exercise?.id, exercise?.type, speakDictation]);

useEffect(() => {
  return () => {
    void Speech.stop();
  };
}, []);

  useEffect(() => {
    if (exercise?.type !== 'WORD_ORDER') {
      setWordOrderAvailableTokens([]);
      setWordOrderAnswerTokens([]);
      return;
    }

    const payload = exercise.payload as WordOrderPayload;

    const tokens = Array.isArray(payload.tokens)
      ? payload.tokens.filter(
        (token): token is string =>
          typeof token === 'string' && token.trim().length > 0
      )
      : [];

    setWordOrderAvailableTokens(createWordOrderTokens(tokens));
    setWordOrderAnswerTokens([]);
  }, [exercise]);

  useEffect(() => {
  if (exercise?.type !== 'MATCH') {
    setSelectedMatchWord(null);
    setMatchSelections([]);
    return;
  }

  setSelectedMatchWord(null);
  setMatchSelections([]);
}, [exercise]);

  const addWordOrderToken = (token: WordOrderToken) => {
    if (submitting || attempt) {
      return;
    }

    setWordOrderAvailableTokens((current) =>
      current.filter((item) => item.id !== token.id)
    );

    setWordOrderAnswerTokens((current) => [...current, token]);
  };

  const removeWordOrderToken = (token: WordOrderToken) => {
    if (submitting || attempt) {
      return;
    }

    setWordOrderAnswerTokens((current) =>
      current.filter((item) => item.id !== token.id)
    );

    setWordOrderAvailableTokens((current) => [...current, token]);
  };

  const selectMatchWord = (word: string) => {
  if (submitting || attempt) {
    return;
  }

  const alreadyMatched = matchSelections.some(
    (match) => match.word === word
  );

  if (alreadyMatched) {
    setMatchSelections((current) =>
      current.filter((match) => match.word !== word)
    );

    if (selectedMatchWord === word) {
      setSelectedMatchWord(null);
    }

    return;
  }

  setSelectedMatchWord(word);
};

const selectMatchTranslation = (translation: string) => {
  if (submitting || attempt || !selectedMatchWord) {
    return;
  }

  const translationAlreadyUsed = matchSelections.some(
    (match) => match.translation === translation
  );

  if (translationAlreadyUsed) {
    return;
  }

  setMatchSelections((current) => [
    ...current,
    {
      word: selectedMatchWord,
      translation,
    },
  ]);

  setSelectedMatchWord(null);
};

  const sendAttempt = useCallback(async () => {
    if (!exercise || submitting || attempt) return;

    let response: unknown;

    if (isChoiceExercise(exercise.type)) {
      if (selectedOptionIndex === null) {
        Alert.alert(
          t('study.exercise.alerts.chooseAnswerTitle'),
          t('study.exercise.alerts.chooseAnswerMessage')
        );
        return;
      }

      response = {
        index: selectedOptionIndex,
      };
    } else if (exercise.type === 'FLASHCARD') {
      const answer = flashcardAnswer.trim();

      if (!answer) {
        Alert.alert(
          t('study.exercise.alerts.typeAnswerTitle'),
          t('study.exercise.alerts.typeAnswerMessage')
        );
        return;
      }

      response = {
        answer,
      };
    } else if (exercise.type === 'WORD_ORDER') {
      if (wordOrderAnswerTokens.length === 0) {
        Alert.alert(
          t('study.exercise.alerts.buildSentenceTitle'),
          t('study.exercise.alerts.buildSentenceMessage')
        );
        return;
      }

      if (wordOrderAvailableTokens.length > 0) {
        Alert.alert(
          t('study.exercise.alerts.incompleteSentenceTitle'),
          t('study.exercise.alerts.incompleteSentenceMessage')
        );
        return;
      }

      response = {
        tokens: wordOrderAnswerTokens.map((token) => token.value),
      };
    } else if (exercise.type === 'MATCH') {
  const totalWords = Array.isArray(matchPayload?.left)
    ? matchPayload.left.length
    : 0;

  if (totalWords === 0) {
    setError(t('study.exercise.errors.matchPairsNotLoaded'));
    return;
  }

  if (matchSelections.length !== totalWords) {
    Alert.alert(
      t('study.exercise.alerts.completeAllPairsTitle'),
      t('study.exercise.alerts.completeAllPairsMessage')
    );
    return;
  }

  response = {
    matches: matchSelections,
  };
}else if (exercise.type === 'DICTATION') {
  const text = dictationAnswer.trim();

  if (!text) {
    Alert.alert(
      t('study.exercise.alerts.typeWhatYouHeardTitle'),
      t('study.exercise.alerts.typeWhatYouHeardMessage')
    );
    return;
  }

  response = {
    text,
  };
}else if (exercise.type === 'CREATE_SENTENCE') {
  const sentence = createdSentence.trim();

  if (!sentence) {
    Alert.alert(
      t('study.exercise.alerts.writeSentenceTitle'),
      t('study.exercise.alerts.writeSentenceMessage')
    );
    return;
  }

  response = {
    sentence,
  };
} else {
  setError(
    t('study.exercise.errors.typeNotAvailable', { type: exercise.type })
  );
  return;
}

    try {
      setSubmitting(true);
      setError(null);

      const result = await submitStudyAttempt(exercise.id, response);
      if (sessionId) {
        try {
          await registerStudyAttempt(sessionId, {
            verdict: result.verdict,
            outcome: result.outcome,
            score: result.score,
            exerciseType: exercise.type,
          });
        } catch (statsError) {
          /**
           * A resposta já foi salva no backend.
           * Então falha de estatística local não deve impedir
           * o usuário de receber o feedback do exercício.
           */
          console.warn(
            '[ExerciseScreen] failed to register attempt stats:',
            statsError
          );
        }
      }
      /**
       * O primeiro exercício já foi respondido com sucesso.
       * Agora ele não precisa mais ficar no armazenamento local.
       */
      if (sessionId) {
        await removeCachedInitialStudyExercise(sessionId);
      }

      setAttempt(result);
    } catch (err: any) {
      console.error(
        '[ExerciseScreen] submit attempt error:',
        err?.response?.data ?? err?.message ?? err
      );

      const apiError = err?.response?.data?.error;

      if (apiError === 'INVALID_RESPONSE_SHAPE') {
        setError(t('study.exercise.errors.invalidResponseShape'));
      } else if (apiError === 'EXERCISE_NOT_FOUND') {
        setError(t('study.exercise.errors.exerciseNotFound'));
      } else {
        setError(t('study.exercise.errors.evaluateFailed'));
      }
    } finally {
      setSubmitting(false);
    }
  }, [
  attempt,
  createdSentence,
  dictationAnswer,
  exercise,
  flashcardAnswer,
  matchPayload,
  matchSelections,
  selectedOptionIndex,
  sessionId,
  submitting,
  t,
  wordOrderAnswerTokens,
  wordOrderAvailableTokens,
]);

  const loadNextExercise = useCallback(async () => {
    if (!sessionId || loadingNext) return;

    try {
      setLoadingNext(true);
      setError(null);

      const result = await fetchNextStudyExercise(sessionId);

      if (!result.exercise) {
        try {
          await finishStudySessionStats(sessionId);
        } catch (statsError) {
          console.warn(
            '[ExerciseScreen] failed to finish session stats:',
            statsError
          );
        }

        router.replace({
          pathname: '/study/results',
          params: {
            sessionId,
            ...(listId && { listId }),
          },
        });

        return;
      }

      setExercise(result.exercise);
      setProgress((current) => current && { ...current, done: current.done + 1 });
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      setAttempt(null);
      setSelectedOptionIndex(null);
      setFlashcardAnswer('');
      setDictationAnswer('');
      setCreatedSentence('');
    } catch (err: any) {
      console.error(
        '[ExerciseScreen] next exercise error:',
        err?.response?.data ?? err?.message ?? err
      );

      setError(t('study.exercise.errors.nextExerciseFailed'));
    } finally {
      setLoadingNext(false);
    }
  }, [listId, loadingNext, router, sessionId, t]);

  const skipCurrentExercise = useCallback(async () => {
  if (!sessionId || submitting || loadingNext || attempt) {
    return;
  }

  try {
    setError(null);

    if (exercise) {
      await registerStudySkip(sessionId, {
        exerciseType: exercise.type,
      });
    }

    await removeCachedInitialStudyExercise(sessionId);

    await loadNextExercise();
  } catch (err) {
    console.warn('[ExerciseScreen] skip exercise error:', err);
    setError(t('study.exercise.errors.skipFailed'));
  }
}, [
  attempt,
  exercise,
  loadNextExercise,
  loadingNext,
  sessionId,
  submitting,
  t,
]);

  const endSession = useCallback(() => {
    if (!sessionId) {
      leaveSession();
      return;
    }

    Alert.alert(
      t('study.exercise.alerts.endSessionTitle'),
      t('study.exercise.alerts.endSessionMessage'),
      [
        {
          text: t('study.exercise.alerts.continueStudying'),
          style: 'cancel',
        },
        {
          text: t('study.exercise.alerts.endSessionConfirm'),
          style: 'destructive',
          onPress: async () => {
            try {
              await finishStudySession(sessionId);
            } catch (err) {
              console.warn('[ExerciseScreen] finish session error:', err);
            } finally {
              leaveSession();
            }
          },
        },
      ]
    );
  }, [leaveSession, sessionId, t]);

  const leaveLabel = t(listId ? 'studyList.backToList' : 'common.back');

  if (loading) return <StatusView mood="wave" message={t('study.exercise.loadingText')} />;

  if (error && !exercise && !finished) {
    return (
      <StatusView message={error}>
        <Button label={leaveLabel} onPress={leaveSession} />
      </StatusView>
    );
  }

  if (finished) {
    return (
      <StatusView
        mood="celebrate"
        title={t('study.exercise.finishTitle')}
        message={t('study.exercise.finishText')}
      >
        <Button label={leaveLabel} onPress={leaveSession} />
      </StatusView>
    );
  }

  if (!exercise) {
    return (
      <StatusView message={t('study.exercise.noExerciseAvailable')}>
        <Button label={leaveLabel} onPress={leaveSession} />
      </StatusView>
    );
  }

const unsupported =
  exercise.type !== 'FLASHCARD' &&
  exercise.type !== 'DICTATION' &&
  exercise.type !== 'CREATE_SENTENCE' &&
  exercise.type !== 'WORD_ORDER' &&
  exercise.type !== 'MATCH' &&
  !isChoiceExercise(exercise.type);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.s2 }]}>
        <IconButton icon="close" label={t('study.exercise.endSessionButton')} onPress={endSession} />

        {progress ? (
          <>
            <View
              style={styles.progressTrack}
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: progress.total, now: progress.done }}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(
                      100,
                      ((progress.done + (attempt ? 1 : 0)) / progress.total) * 100
                    )}%`,
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {Math.min(progress.done + 1, progress.total)}/{progress.total}
            </Text>
          </>
        ) : null}
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle}>
          {getExerciseLabel(exercise.type, t)}
          {directionLabel ? ` · ${directionLabel}` : ''}
        </Text>

        {unsupported ? (
          <View style={styles.exerciseCard}>
            <Text style={styles.exerciseTitle}>
              {t('study.exercise.unsupported.title')}
            </Text>

            <Text style={styles.exerciseDescription}>
              {t('study.exercise.unsupported.description1')}{' '}
              <Text style={styles.boldText}>{exercise.type}</Text>.
            </Text>

            <Text style={styles.exerciseDescription}>
              {t('study.exercise.unsupported.description2')}
            </Text>

            <Button
              label={t('study.exercise.endSessionButton')}
              onPress={endSession}
              style={styles.endSession}
            />
          </View>
        ) : (
          <>
            {isChoiceExercise(exercise.type) && (
              <View style={styles.exerciseCard}>
                <Text style={styles.eyebrow}>
                  {getChoiceInstruction(exercise.type, t)}
                </Text>

                <View style={styles.hero}>
                  <Text
                    style={[
                      styles.heroText,
                      getChoicePrompt(exercise.type, choicePayload, t).length > LONG_PROMPT &&
                        styles.heroTextLong,
                    ]}
                  >
                    {getChoicePrompt(exercise.type, choicePayload, t)}
                  </Text>
                </View>

                {!choicePayload?.options?.length ? (
                  <Text style={styles.inlineError}>
                    {t('study.exercise.choice.optionsUnavailable')}
                  </Text>
                ) : (
                  <View style={styles.options}>
                    {choicePayload.options.map((option, index) => {
                      const selected = selectedOptionIndex === index;
                      // Depois da resposta, a certa fica verde e a escolhida errada, vermelha.
                      const isRight = !!attempt && choicePayload.correctIndex === index;
                      const isWrong = !!attempt && selected && attempt.verdict === 'INCORRECT';

                      return (
                        <Pressable
                          key={`${option}-${index}`}
                          style={[
                            styles.option,
                            selected && styles.optionSelected,
                            submitting && styles.optionDisabled,
                            isRight && styles.optionRight,
                            isWrong && styles.optionWrong,
                          ]}
                          onPress={() => setSelectedOptionIndex(index)}
                          disabled={submitting || !!attempt}
                        >
                          <View
                            style={[
                              styles.optionCircle,
                              selected && styles.optionCircleSelected,
                              isRight && styles.optionCircleRight,
                              isWrong && styles.optionCircleWrong,
                            ]}
                          >
                            {(selected || isRight) && (
                              <Ionicons
                                name={isWrong ? 'close' : 'checkmark'}
                                size={14}
                                color="#fff"
                              />
                            )}
                          </View>

                          <Text
                            style={[
                              styles.optionText,
                              selected && styles.optionTextSelected,
                            ]}
                          >
                            {option}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            )}

            {exercise.type === 'FLASHCARD' && (
              <View style={styles.exerciseCard}>
                <Text style={styles.eyebrow}>{t('study.exercise.flashcard.eyebrow')}</Text>

                <View style={styles.hero}>
                  <Text style={styles.heroText}>
                    {flashcardPayload?.front ?? t('study.exercise.flashcard.defaultWord')}
                  </Text>
                </View>

                {!!flashcardPayload?.note && (
                  <Text style={styles.noteText}>
                    {flashcardPayload.note}
                  </Text>
                )}

                <TextInput
                  style={styles.answerInput}
                  placeholder={t('study.exercise.flashcard.placeholder')}
                  placeholderTextColor={colors.light}
                  value={flashcardAnswer}
                  onChangeText={setFlashcardAnswer}
                  editable={!submitting && !attempt}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={sendAttempt}
                />
              </View>
            )}

            {exercise.type === 'DICTATION' && (
  <View style={styles.exerciseCard}>
    <Text style={styles.eyebrow}>{t('study.exercise.dictation.eyebrow')}</Text>

    <View style={styles.dictationAudioArea}>
      <Vox mood="listen" size={112} />

      <Text style={styles.dictationAudioTitle}>{t('study.exercise.dictation.audioTitle')}</Text>

      <Text style={styles.dictationAudioDescription}>
        {t('study.exercise.dictation.audioDescription')}
      </Text>

                    <View style={styles.dictationActions}>
                      <View style={styles.dictationSpeedSection}>
  <Text style={styles.dictationSpeedLabel}>{t('study.exercise.dictation.speedLabel')}</Text>

  <View style={styles.dictationSpeedOptions}>
    <Pressable
      style={[
        styles.dictationSpeedButton,
        dictationRate === 0.82 && styles.dictationSpeedButtonActive,
        (submitting || !!attempt) && styles.dictationSpeedButtonDisabled,
      ]}
      onPress={() => setDictationRate(0.82)}
      disabled={submitting || !!attempt}
    >
      <Ionicons
        name="play-outline"
        size={15}
        color={dictationRate === 0.82 ? '#FFFFFF' : colors.primary}
      />

      <Text
        style={[
          styles.dictationSpeedButtonText,
          dictationRate === 0.82 && styles.dictationSpeedButtonTextActive,
        ]}
      >
        {t('study.exercise.dictation.speedNormal')}
      </Text>
    </Pressable>

    <Pressable
      style={[
        styles.dictationSpeedButton,
        dictationRate === 0.62 && styles.dictationSpeedButtonActive,
        (submitting || !!attempt) && styles.dictationSpeedButtonDisabled,
      ]}
      onPress={() => setDictationRate(0.62)}
      disabled={submitting || !!attempt}
    >
      <Ionicons
        name="speedometer-outline"
        size={15}
        color={dictationRate === 0.62 ? '#FFFFFF' : colors.primary}
      />

      <Text
        style={[
          styles.dictationSpeedButtonText,
          dictationRate === 0.62 && styles.dictationSpeedButtonTextActive,
        ]}
      >
        {t('study.exercise.dictation.speedSlow')}
      </Text>
    </Pressable>
  </View>
</View>
  <Pressable
    style={styles.dictationReplayButton}
    onPress={() => {
      void playDictation();
    }}
    disabled={submitting || !!attempt}
  >
    <Ionicons
      name="refresh-outline"
      size={18}
      color={colors.primary}
    />

    <Text style={styles.dictationReplayButtonText}>
      {t('study.exercise.dictation.replay')}
    </Text>
  </Pressable>

  <Pressable
    style={[
      styles.dictationSkipButton,
      (submitting || loadingNext || !!attempt) &&
        styles.dictationSkipButtonDisabled,
    ]}
    onPress={() => {
      void skipCurrentExercise();
    }}
    disabled={submitting || loadingNext || !!attempt}
  >
    <Ionicons
      name="play-skip-forward-outline"
      size={18}
      color={colors.muted}
    />

    <Text style={styles.dictationSkipButtonText}>
      {loadingNext ? t('study.exercise.dictation.skipping') : t('study.exercise.dictation.skip')}
    </Text>
  </Pressable>
</View>
    </View>

    {!!dictationPayload?.hintTranslation && (
      <View style={styles.dictationHint}>
        <Ionicons
          name="bulb-outline"
          size={17}
          color={colors.sunText}
        />

        <Text style={styles.dictationHintText}>
          {t('study.exercise.dictation.hint', { hint: dictationPayload.hintTranslation })}
        </Text>
      </View>
    )}

    <TextInput
      style={styles.dictationInput}
      placeholder={t('study.exercise.dictation.placeholder')}
      placeholderTextColor={colors.light}
      value={dictationAnswer}
      onChangeText={setDictationAnswer}
      editable={!submitting && !attempt}
      autoCapitalize="sentences"
      autoCorrect={false}
      multiline
      textAlignVertical="top"
      returnKeyType="done"
      onSubmitEditing={sendAttempt}
    />
  </View>
)}

{exercise.type === 'CREATE_SENTENCE' && (
  <View style={styles.exerciseCard}>
    <Text style={styles.eyebrow}>
      {t('study.exercise.createSentence.eyebrow')}
    </Text>

    <View style={styles.createSentenceWordCard}>
      <Text style={styles.createSentenceWord}>
        {createSentencePayload?.word ?? t('study.exercise.createSentence.defaultWord')}
      </Text>

      {!!createSentencePayload?.translation && (
        <Text style={styles.createSentenceTranslation}>
          {createSentencePayload.translation}
        </Text>
      )}
    </View>

    <View style={styles.createSentenceRequirements}>
      <View style={styles.createSentenceRequirementRow}>
        <Ionicons
          name="checkmark-circle-outline"
          size={17}
          color={colors.primary}
        />

        <Text style={styles.createSentenceRequirementText}>
          {t('study.exercise.createSentence.requirementUseWord')}
        </Text>
      </View>

      {(createSentencePayload?.constraints?.minWords ?? 0) > 0 && (
        <View style={styles.createSentenceRequirementRow}>
          <Ionicons
            name="text-outline"
            size={17}
            color={colors.primary}
          />

          <Text style={styles.createSentenceRequirementText}>
            {t('study.exercise.createSentence.requirementMinWords', {
              count: createSentencePayload?.constraints?.minWords,
            })}
          </Text>
        </View>
      )}

      <View style={styles.createSentenceRequirementRow}>
        <Ionicons
          name="language-outline"
          size={17}
          color={colors.primary}
        />

        <Text style={styles.createSentenceRequirementText}>
          {t('study.exercise.createSentence.requirementLanguage')}
        </Text>
      </View>
    </View>

    <TextInput
      style={styles.createSentenceInput}
      placeholder={t('study.exercise.createSentence.placeholder')}
      placeholderTextColor={colors.light}
      value={createdSentence}
      onChangeText={setCreatedSentence}
      editable={!submitting && !attempt}
      autoCapitalize="sentences"
      autoCorrect={false}
      multiline
      textAlignVertical="top"
      returnKeyType="default"
    />

    {(createSentencePayload?.constraints?.minWords ?? 0) > 0 && (
      <Text style={styles.createSentenceWordCount}>
        {createdSentence
          .trim()
          .split(/\s+/)
          .filter(Boolean).length}{' '}
        {t('study.exercise.createSentence.wordCount')}
      </Text>
    )}
  </View>
)}

            {exercise.type === 'WORD_ORDER' && (
  <View style={styles.exerciseCard}>
    <Text style={styles.eyebrow}>{t('study.exercise.wordOrder.eyebrow')}</Text>

    <Text style={styles.wordOrderInstruction}>
      {t('study.exercise.wordOrder.instruction')}
    </Text>

    <View style={styles.wordOrderAnswerArea}>
      {wordOrderAnswerTokens.length === 0 ? (
        <Text style={styles.wordOrderEmptyText}>
          {t('study.exercise.wordOrder.emptyText')}
        </Text>
      ) : (
        <View style={styles.wordOrderTokensWrap}>
          {wordOrderAnswerTokens.map((token) => (
            <Pressable
              key={token.id}
              style={[
                styles.wordOrderToken,
                styles.wordOrderAnswerToken,
                (submitting || !!attempt) &&
                  styles.wordOrderTokenDisabled,
              ]}
              onPress={() => removeWordOrderToken(token)}
              disabled={submitting || !!attempt}
            >
              <Text style={styles.wordOrderAnswerTokenText}>
                {token.value}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>

    <Text style={styles.wordOrderSectionLabel}>
      {t('study.exercise.wordOrder.availableLabel')}
    </Text>

    <View style={styles.wordOrderTokensWrap}>
      {wordOrderAvailableTokens.map((token) => (
        <Pressable
          key={token.id}
          style={[
            styles.wordOrderToken,
            (submitting || !!attempt) && styles.wordOrderTokenDisabled,
          ]}
          onPress={() => addWordOrderToken(token)}
          disabled={submitting || !!attempt}
        >
          <Text style={styles.wordOrderTokenText}>
            {token.value}
          </Text>
        </Pressable>
      ))}
    </View>
  </View>
)}

{exercise.type === 'MATCH' && (
  <View style={styles.exerciseCard}>
    <Text style={styles.eyebrow}>{t('study.exercise.match.eyebrow')}</Text>

    <Text style={styles.matchInstruction}>
      {t('study.exercise.match.instruction')}
    </Text>

    {!matchPayload?.left?.length || !matchPayload?.right?.length ? (
      <Text style={styles.inlineError}>
        {t('study.exercise.match.pairsUnavailable')}
      </Text>
    ) : (
      <View style={styles.matchColumns}>
        <View style={styles.matchColumn}>
          <Text style={styles.matchColumnTitle}>{t('study.exercise.match.wordsColumn')}</Text>

          <View style={styles.matchItems}>
            {matchPayload.left.map((word, index) => {
              const match = matchSelections.find(
                (item) => item.word === word
              );

              const selected = selectedMatchWord === word;

              return (
                <Pressable
                  key={`${word}-${index}`}
                  style={[
                    styles.matchItem,
                    selected && styles.matchItemSelected,
                    !!match && styles.matchItemMatched,
                    (submitting || !!attempt) &&
                      styles.matchItemDisabled,
                  ]}
                  onPress={() => selectMatchWord(word)}
                  disabled={submitting || !!attempt}
                >
                  <Text
                    style={[
                      styles.matchItemText,
                      selected && styles.matchItemTextSelected,
                      !!match && styles.matchItemTextMatched,
                    ]}
                  >
                    {word}
                  </Text>

                  {!!match && (
                    <View style={styles.matchConnectedBadge}>
                      <Ionicons
                        name="checkmark"
                        size={13}
                        color="#FFFFFF"
                      />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.matchColumn}>
          <Text style={styles.matchColumnTitle}>{t('study.exercise.match.translationsColumn')}</Text>

          <View style={styles.matchItems}>
            {matchPayload.right.map((translation, index) => {
              const alreadyUsed = matchSelections.some(
                (item) => item.translation === translation
              );

              const canSelect =
                !!selectedMatchWord &&
                !alreadyUsed &&
                !submitting &&
                !attempt;

              return (
                <Pressable
                  key={`${translation}-${index}`}
                  style={[
                    styles.matchItem,
                    alreadyUsed && styles.matchTranslationUsed,
                    !canSelect && !alreadyUsed && styles.matchItemInactive,
                    (submitting || !!attempt) &&
                      styles.matchItemDisabled,
                  ]}
                  onPress={() => selectMatchTranslation(translation)}
                  disabled={!canSelect}
                >
                  <Text
                    style={[
                      styles.matchItemText,
                      alreadyUsed && styles.matchTranslationUsedText,
                    ]}
                  >
                    {translation}
                  </Text>

                  {alreadyUsed && (
                    <Ionicons
                      name="checkmark-circle"
                      size={17}
                      color={colors.success}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    )}

    {matchSelections.length > 0 && (
      <Text style={styles.matchProgressText}>
        {t('study.exercise.match.progress', {
          matched: matchSelections.length,
          total: matchPayload?.left?.length,
        })}
      </Text>
    )}
  </View>
)}

            {!!error && <Text style={styles.inlineError}>{error}</Text>}

            {attempt ? (
              <View
                accessibilityLiveRegion="polite"
                onLayout={({ nativeEvent }) =>
                  scrollRef.current?.scrollTo({ y: nativeEvent.layout.y - spacing.s8 })
                }
                style={[
                  styles.feedbackCard,
                  attempt.verdict === 'CORRECT'
                    ? styles.feedbackCorrect
                    : styles.feedbackIncorrect,
                ]}
              >
                <View style={styles.feedbackTop}>
                  <Vox
                    mood={
                      attempt.verdict === 'CORRECT'
                        ? 'celebrate'
                        : attempt.verdict === 'PARTIAL'
                          ? 'wave'
                          : 'think'
                    }
                    size={72}
                  />
                  <Text style={styles.feedbackTitle}>{getVerdictTitle(attempt.verdict, t)}</Text>
                </View>

                <Text style={styles.feedbackText}>{attempt.feedback}</Text>

                <Text style={styles.feedbackMeta}>
                  {t('study.exercise.score', { score: Math.round(attempt.score * 100) })}
                </Text>
                <View style={styles.reviewSchedule}>
  <Ionicons
    name={
      attempt.outcome === 'KNOWN'
        ? 'calendar-outline'
        : 'refresh-outline'
    }
    size={17}
    color={attempt.outcome === 'KNOWN' ? colors.successText : colors.sunText}
  />

  <Text
    style={[
      styles.reviewScheduleText,
      attempt.outcome === 'KNOWN'
        ? styles.reviewScheduleKnown
        : styles.reviewScheduleUnknown,
    ]}
  >
    {attempt.outcome === 'KNOWN'
      ? t('study.exercise.nextReviewDate', { date: formatNextReviewDate(attempt.nextDueAt, t) })
      : t('study.exercise.reviewSoon')}
  </Text>
</View>

                {exercise.type === 'MATCH' &&
  attempt.verdict !== 'CORRECT' &&
  Array.isArray(matchPayload?.pairs) &&
  matchPayload.pairs.length > 0 && (
    <View style={styles.matchCorrection}>
      <Text style={styles.matchCorrectionTitle}>
        {t('study.exercise.match.correctionTitle')}
      </Text>

      <Text style={styles.matchCorrectionDescription}>
        {t('study.exercise.match.correctionDescription')}
      </Text>

      <View style={styles.matchCorrectionList}>
        {matchPayload.pairs.map((pair, index) => {
          const userMatch = matchSelections.find(
            (selection) =>
              normalizeWordOrderToken(selection.word) ===
              normalizeWordOrderToken(pair.word)
          );

          const userTranslation = userMatch?.translation ?? null;

          const isCorrect =
            !!userTranslation &&
            normalizeWordOrderToken(userTranslation) ===
              normalizeWordOrderToken(pair.translation);

          return (
            <View
              key={`${pair.word}-${pair.translation}-${index}`}
              style={[
                styles.matchCorrectionItem,
                isCorrect
                  ? styles.matchCorrectionItemCorrect
                  : styles.matchCorrectionItemWrong,
              ]}
            >
              <View style={styles.matchCorrectionItemHeader}>
                <Ionicons
                  name={
                    isCorrect
                      ? 'checkmark-circle'
                      : 'close-circle'
                  }
                  size={19}
                  color={isCorrect ? colors.success : colors.danger}
                />

                <Text
                  style={[
                    styles.matchCorrectionWord,
                    isCorrect
                      ? styles.matchCorrectionTextCorrect
                      : styles.matchCorrectionTextWrong,
                  ]}
                >
                  {pair.word}
                </Text>
              </View>

              {isCorrect ? (
                <Text
                  style={[
                    styles.matchCorrectionAnswer,
                    styles.matchCorrectionTextCorrect,
                  ]}
                >
                  {pair.translation}
                </Text>
              ) : (
                <>
                  <Text style={styles.matchCorrectionUserAnswer}>
                    {t('study.exercise.match.yourAnswer')}{' '}
                    <Text style={styles.matchCorrectionWrongAnswer}>
                      {userTranslation ?? t('study.exercise.match.notMatched')}
                    </Text>
                  </Text>

                  <Text style={styles.matchCorrectionExpectedAnswer}>
                    {t('study.exercise.match.correctAnswer', { translation: pair.translation })}
                  </Text>
                </>
              )}
            </View>
          );
        })}
      </View>
    </View>
  )}

{exercise.type === 'DICTATION' &&
  attempt.verdict !== 'CORRECT' &&
  dictationPayload?.textToDictate && (
    <View style={styles.dictationCorrectAnswer}>
      <View style={styles.dictationCorrectAnswerHeader}>
        <Ionicons
          name="checkmark-circle"
          size={18}
          color={colors.success}
        />

        <Text style={styles.dictationCorrectAnswerTitle}>
          {t('study.exercise.dictation.correctAnswerTitle')}
        </Text>
      </View>

      <Text style={styles.dictationCorrectAnswerText}>
        {dictationPayload.textToDictate}
      </Text>
    </View>
  )}
  {exercise.type === 'CREATE_SENTENCE' &&
  attempt.verdict !== 'CORRECT' &&
  attempt.aiModel !== 'fallback-deterministic' && (
    <View style={styles.createSentenceCorrection}>
      {!!attempt.correctedSentence && (
        <View style={styles.createSentenceCorrectedBlock}>
          <Text style={styles.createSentenceCorrectedTitle}>
            {t('study.exercise.createSentence.correctionTitle')}
          </Text>
          <Text style={styles.createSentenceCorrectedText}>
            {attempt.correctedSentence}
          </Text>
        </View>
      )}

      {Array.isArray(attempt.issues) && attempt.issues.length > 0 && (
        <View style={styles.createSentenceIssuesBlock}>
          <Text style={styles.createSentenceIssuesTitle}>
            {t('study.exercise.createSentence.issuesTitle')}
          </Text>
              {attempt.issues.map((issue: Issue, index: number) => ( // <-- AGORA COM O TIPO CORRETO
              <View
                key={`${issue.type}-${index}`}
                style={styles.createSentenceIssueItem}
              >
                <Ionicons
                  name="alert-circle-outline"
                  size={17}
                  color={colors.danger}
                />
                <Text style={styles.createSentenceIssueText}>
                  {issue.explanation}
                </Text>
              </View>
            ))}
        </View>
      )}
    </View>
  )}
                {exercise.type === 'WORD_ORDER' &&
  attempt.verdict !== 'CORRECT' &&
  wordOrderPayload?.targetSentence &&
  wordOrderAnswerTokens.length > 0 && (
    <View style={styles.wordOrderCorrection}>
      <Text style={styles.wordOrderCorrectionTitle}>
        {t('study.exercise.wordOrder.correctionTitle')}
      </Text>

      <Text style={styles.wordOrderCorrectionDescription}>
        {t('study.exercise.wordOrder.correctionDescription')}
      </Text>

      <View style={styles.wordOrderCorrectionTokens}>
        {wordOrderAnswerTokens.map((token, index) => {
          const expectedToken = correctWordOrderTokens[index];

          const isCorrectPosition =
            typeof expectedToken === 'string' &&
            normalizeWordOrderToken(token.value) ===
              normalizeWordOrderToken(expectedToken);

          return (
            <View
              key={token.id}
              style={[
                styles.wordOrderCorrectionToken,
                isCorrectPosition
                  ? styles.wordOrderCorrectionTokenCorrect
                  : styles.wordOrderCorrectionTokenWrong,
              ]}
            >
              <Text
                style={[
                  styles.wordOrderCorrectionTokenText,
                  isCorrectPosition
                    ? styles.wordOrderCorrectionTokenTextCorrect
                    : styles.wordOrderCorrectionTokenTextWrong,
                ]}
              >
                {token.value}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.wordOrderCorrectAnswer}>
        <View style={styles.wordOrderCorrectAnswerHeader}>
          <Ionicons
            name="checkmark-circle"
            size={18}
            color={colors.success}
          />

          <Text style={styles.wordOrderCorrectAnswerTitle}>
            {t('study.exercise.wordOrder.correctAnswerTitle')}
          </Text>
        </View>

        <Text style={styles.wordOrderCorrectAnswerText}>
          {wordOrderPayload.targetSentence}
        </Text>
      </View>
    </View>
  )}

              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      {unsupported ? null : (
        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.s4 }]}>
          {attempt ? (
            <Button
              label={t('study.exercise.nextExercise')}
              onPress={() => void loadNextExercise()}
              loading={loadingNext}
            />
          ) : (
            <Button
              label={t('study.exercise.checkAnswer')}
              onPress={() => void sendAttempt()}
              loading={submitting}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  progressTrack: {
    flex: 1,
    height: 12,
    borderRadius: radio.full,
    backgroundColor: colors.primaryMid,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: radio.full, backgroundColor: colors.primary },
  progressText: {
    minWidth: 40,
    color: colors.muted,
    fontFamily: 'DM Sans Bold',
    fontSize: 14,
    textAlign: 'right',
  },
  footer: { paddingHorizontal: spacing.s5, paddingTop: spacing.s3 },
  endSession: { marginTop: spacing.s4 },
  feedbackTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  optionRight: { borderColor: colors.success, backgroundColor: colors.successBg },
  optionWrong: { borderColor: colors.danger, backgroundColor: colors.dangerBg },
  optionCircleRight: { borderColor: colors.success, backgroundColor: colors.success },
  optionCircleWrong: { borderColor: colors.danger, backgroundColor: colors.danger },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: spacing.s5,
    paddingTop: spacing.s2,
    gap: spacing.s3,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    paddingHorizontal: spacing.s4,
    paddingBottom: spacing.s2,
  },

  exerciseCard: { },
  eyebrow: {
    fontFamily: fonts.title,
    color: colors.text,
    fontSize: 22,
    lineHeight: 28,
    textAlign: 'center',
  },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radio.xl,
    minHeight: 176,
    paddingVertical: spacing.s5,
    marginTop: spacing.s4,
    paddingHorizontal: spacing.s4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroText: {
    color: '#fff',
    fontFamily: fonts.display,
    fontSize: 36,
    textAlign: 'center',
  },
  heroTextLong: {
    fontSize: 23,
    lineHeight: 31,
  },

  options: {
    marginTop: spacing.s4,
    gap: spacing.s2,
  },
  option: {
    minHeight: 62,
    paddingVertical: spacing.s3,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radio.md,
    paddingHorizontal: spacing.s3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    backgroundColor: colors.surface,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  optionDisabled: {
    opacity: 0.7,
  },
  optionCircle: {
    width: 24,
    height: 24,
    borderRadius: radio.full,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCircleSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    flex: 1,
    color: colors.text,
    fontFamily: 'DM Sans Medium',
    fontSize: 16,
    lineHeight: 22,
  },
  optionTextSelected: {
    fontFamily: 'DM Sans Bold',
  },

  answerInput: {
    height: 54,
    marginTop: spacing.s4,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radio.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.s4,
    color: colors.text,
    fontFamily: 'DM Sans',
    fontSize: 15,
  },
  noteText: {
    marginTop: spacing.s3,
    color: colors.muted,
    fontFamily: 'DM Sans',
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
  },

  feedbackCard: {
    borderRadius: radio.lg,
    padding: spacing.s4,
  },
  feedbackCorrect: {
    backgroundColor: colors.mint,
  },
  feedbackIncorrect: {
    backgroundColor: colors.coral,
  },
  feedbackTitle: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 24,
  },
  feedbackText: {
    marginTop: spacing.s2,
    color: colors.text,
    fontFamily: 'DM Sans',
    lineHeight: 20,
    fontSize: 15,
  },
  feedbackMeta: {
    marginTop: spacing.s3,
    color: colors.muted,
    fontFamily: 'DM Sans SemiBold',
    fontSize: 12,
  },


  inlineError: {
    color: colors.danger,
    fontFamily: 'DM Sans Medium',
    textAlign: 'center',
    fontSize: 14,
  },


  exerciseTitle: {
    color: colors.text,
    fontFamily: 'DM Sans Bold',
    fontSize: 17,
  },
  exerciseDescription: {
    color: colors.muted,
    fontFamily: 'DM Sans',
    fontSize: 15,
    lineHeight: 20,
    marginTop: spacing.s2,
  },
  boldText: {
    color: colors.text,
    fontFamily: 'DM Sans Bold',
  },

  wordOrderInstruction: {
  marginTop: spacing.s2,
  color: colors.muted,
  fontFamily: 'DM Sans',
  fontSize: 14,
  lineHeight: 19,
  textAlign: 'center',
},

wordOrderAnswerArea: {
  minHeight: 100,
  marginTop: spacing.s4,
  padding: spacing.s3,
  justifyContent: 'center',
  borderWidth: 2,
  borderStyle: 'dashed',
  borderColor: colors.border,
  borderRadius: radio.md,
  backgroundColor: colors.surface,
},

wordOrderEmptyText: {
  color: colors.muted,
  fontFamily: 'DM Sans',
  fontSize: 14,
  lineHeight: 19,
  textAlign: 'center',
},

wordOrderSectionLabel: {
  marginTop: spacing.s4,
  marginBottom: spacing.s2,
  color: colors.text,
  fontFamily: 'DM Sans SemiBold',
  fontSize: 14,
},

wordOrderTokensWrap: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: spacing.s2,
},

wordOrderToken: {
  minHeight: 38,
  justifyContent: 'center',
  paddingHorizontal: spacing.s3,
  paddingVertical: 8,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radio.full,
  backgroundColor: colors.surface,
},

wordOrderAnswerToken: {
  borderColor: colors.primary,
  backgroundColor: colors.primary,
},

wordOrderTokenDisabled: {
  opacity: 0.65,
},

wordOrderTokenText: {
  color: colors.text,
  fontFamily: 'DM Sans SemiBold',
  fontSize: 14,
},

wordOrderAnswerTokenText: {
  color: '#FFFFFF',
  fontFamily: 'DM Sans SemiBold',
  fontSize: 14,
},

wordOrderCorrection: {
  marginTop: spacing.s4,
  paddingTop: spacing.s3,
  borderTopWidth: 1,
  borderTopColor: 'rgba(13, 27, 66, 0.12)',
},

wordOrderCorrectionTitle: {
  color: colors.text,
  fontFamily: 'DM Sans Bold',
  fontSize: 14,
},

wordOrderCorrectionDescription: {
  marginTop: spacing.s1,
  color: colors.muted,
  fontFamily: 'DM Sans',
  fontSize: 12,
  lineHeight: 17,
},

wordOrderCorrectionTokens: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: spacing.s2,
  marginTop: spacing.s3,
},

wordOrderCorrectionToken: {
  paddingHorizontal: spacing.s3,
  paddingVertical: 8,
  borderRadius: radio.full,
  borderWidth: 1,
},

wordOrderCorrectionTokenCorrect: {
  backgroundColor: colors.successBg,
  borderColor: colors.successBorder,
},

wordOrderCorrectionTokenWrong: {
  backgroundColor: colors.dangerBg,
  borderColor: colors.dangerBorder,
},

wordOrderCorrectionTokenText: {
  fontFamily: 'DM Sans SemiBold',
  fontSize: 14,
},

wordOrderCorrectionTokenTextCorrect: {
  color: colors.successText,
},

wordOrderCorrectionTokenTextWrong: {
  color: colors.dangerText,
},

wordOrderCorrectAnswer: {
  marginTop: spacing.s3,
  padding: spacing.s3,
  borderRadius: radio.md,
  borderWidth: 1,
  borderColor: colors.successBorder,
  backgroundColor: colors.successBg,
},

wordOrderCorrectAnswerHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.s2,
},

wordOrderCorrectAnswerTitle: {
  color: colors.successText,
  fontFamily: 'DM Sans Bold',
  fontSize: 14,
},

wordOrderCorrectAnswerText: {
  marginTop: spacing.s2,
  color: colors.successText,
  fontFamily: 'DM Sans Medium',
  fontSize: 14,
  lineHeight: 21,
},

matchInstruction: {
  marginTop: spacing.s2,
  color: colors.muted,
  fontFamily: 'DM Sans',
  fontSize: 14,
  lineHeight: 19,
  textAlign: 'center',
},

matchColumns: {
  flexDirection: 'row',
  gap: spacing.s2,
  marginTop: spacing.s4,
},

matchColumn: {
  flex: 1,
},

matchColumnTitle: {
  marginBottom: spacing.s2,
  color: colors.muted,
  fontFamily: 'DM Sans SemiBold',
  fontSize: 12,
  textAlign: 'center',
},

matchItems: {
  gap: spacing.s2,
},

matchItem: {
  minHeight: 54,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: spacing.s1,
  paddingHorizontal: spacing.s2,
  paddingVertical: spacing.s2,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radio.md,
  backgroundColor: colors.surface,
},

matchItemSelected: {
  borderColor: colors.primary,
  backgroundColor: colors.primaryLight,
},

matchItemMatched: {
  borderColor: colors.successBorder,
  backgroundColor: colors.successBg,
},

matchItemInactive: {
  opacity: 0.6,
},

matchItemDisabled: {
  opacity: 0.7,
},

matchItemText: {
  flex: 1,
  color: colors.text,
  fontFamily: 'DM Sans SemiBold',
  fontSize: 14,
  lineHeight: 17,
  textAlign: 'center',
},

matchItemTextSelected: {
  color: colors.primary,
  fontFamily: 'DM Sans Bold',
},

matchItemTextMatched: {
  color: colors.successText,
},

matchConnectedBadge: {
  width: 19,
  height: 19,
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: radio.full,
  backgroundColor: colors.success,
},

matchTranslationUsed: {
  borderColor: colors.successBorder,
  backgroundColor: colors.successBg,
},

matchTranslationUsedText: {
  color: colors.successText,
},

matchProgressText: {
  marginTop: spacing.s3,
  color: colors.muted,
  fontFamily: 'DM Sans Medium',
  fontSize: 12,
  textAlign: 'center',
},

dictationAudioArea: {
  alignItems: 'center',
  marginTop: spacing.s4,
  padding: spacing.s4,
  borderRadius: radio.lg,
  borderWidth: 1,
  borderColor: colors.primaryMid,
  backgroundColor: colors.primaryLight,
},


dictationAudioTitle: {
  marginTop: spacing.s3,
  color: colors.text,
  fontFamily: 'DM Sans Bold',
  fontSize: 16,
},

dictationAudioDescription: {
  marginTop: spacing.s1,
  color: colors.muted,
  fontFamily: 'DM Sans',
  fontSize: 14,
  lineHeight: 18,
  textAlign: 'center',
},

dictationReplayButton: {
  minHeight: 42,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: spacing.s2,
  marginTop: spacing.s3,
  paddingHorizontal: spacing.s3,
  borderWidth: 1,
  borderColor: colors.primary,
  borderRadius: radio.full,
  backgroundColor: '#FFFFFF',
},

dictationReplayButtonText: {
  color: colors.primary,
  fontFamily: 'DM Sans SemiBold',
  fontSize: 14,
},

dictationHint: {
  flexDirection: 'row',
  alignItems: 'flex-start',
  gap: spacing.s2,
  marginTop: spacing.s3,
  padding: spacing.s3,
  borderRadius: radio.md,
  backgroundColor: colors.sunLight,
  borderWidth: 1,
  borderColor: colors.sunLight,
},

dictationHintText: {
  flex: 1,
  color: colors.sunText,
  fontFamily: 'DM Sans Medium',
  fontSize: 14,
  lineHeight: 18,
},

dictationInput: {
  minHeight: 110,
  marginTop: spacing.s4,
  paddingHorizontal: spacing.s3,
  paddingVertical: spacing.s3,
  borderWidth: 2,
  borderColor: colors.border,
  borderRadius: radio.md,
  backgroundColor: colors.surface,
  color: colors.text,
  fontFamily: 'DM Sans',
  fontSize: 15,
  lineHeight: 22,
},

dictationCorrectAnswer: {
  marginTop: spacing.s4,
  padding: spacing.s3,
  borderWidth: 1,
  borderColor: colors.successBorder,
  borderRadius: radio.md,
  backgroundColor: colors.successBg,
},

dictationCorrectAnswerHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.s2,
},

dictationCorrectAnswerTitle: {
  color: colors.successText,
  fontFamily: 'DM Sans Bold',
  fontSize: 14,
},

dictationCorrectAnswerText: {
  marginTop: spacing.s2,
  color: colors.successText,
  fontFamily: 'DM Sans Medium',
  fontSize: 14,
  lineHeight: 21,
},
dictationSkipButton: {
  minHeight: 40,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: spacing.s2,
  marginTop: spacing.s2,
  paddingHorizontal: spacing.s3,
},

dictationSkipButtonDisabled: {
  opacity: 0.55,
},

dictationSkipButtonText: {
  color: colors.muted,
  fontFamily: 'DM Sans SemiBold',
  fontSize: 14,
},
createSentenceWordCard: {
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 128,
  marginTop: spacing.s4,
  padding: spacing.s4,
  borderRadius: radio.xl,
  backgroundColor: colors.primary,
},

createSentenceWord: {
  color: '#FFFFFF',
  fontFamily: fonts.display,
  fontSize: 36,
  textAlign: 'center',
},

createSentenceTranslation: {
  marginTop: spacing.s2,
  color: 'rgba(255, 255, 255, 0.82)',
  fontFamily: 'DM Sans Medium',
  fontSize: 15,
  textAlign: 'center',
},

createSentenceRequirements: {
  gap: spacing.s2,
  marginTop: spacing.s4,
  padding: spacing.s3,
  borderWidth: 1,
  borderColor: colors.primaryMid,
  borderRadius: radio.md,
  backgroundColor: colors.primaryLight,
},

createSentenceRequirementRow: {
  flexDirection: 'row',
  alignItems: 'flex-start',
  gap: spacing.s2,
},

createSentenceRequirementText: {
  flex: 1,
  color: colors.text,
  fontFamily: 'DM Sans Medium',
  fontSize: 14,
  lineHeight: 18,
},

createSentenceInput: {
  minHeight: 130,
  marginTop: spacing.s4,
  paddingHorizontal: spacing.s3,
  paddingVertical: spacing.s3,
  borderWidth: 2,
  borderColor: colors.border,
  borderRadius: radio.md,
  backgroundColor: colors.surface,
  color: colors.text,
  fontFamily: 'DM Sans',
  fontSize: 15,
  lineHeight: 22,
},

createSentenceWordCount: {
  marginTop: spacing.s2,
  color: colors.muted,
  fontFamily: 'DM Sans Medium',
  fontSize: 12,
  textAlign: 'right',
},
matchCorrection: {
  marginTop: spacing.s4,
  paddingTop: spacing.s3,
  borderTopWidth: 1,
  borderTopColor: 'rgba(13, 27, 66, 0.12)',
},

matchCorrectionTitle: {
  color: colors.text,
  fontFamily: 'DM Sans Bold',
  fontSize: 14,
},

matchCorrectionDescription: {
  marginTop: spacing.s1,
  color: colors.muted,
  fontFamily: 'DM Sans',
  fontSize: 12,
  lineHeight: 17,
},

matchCorrectionList: {
  gap: spacing.s2,
  marginTop: spacing.s3,
},

matchCorrectionItem: {
  padding: spacing.s3,
  borderWidth: 1,
  borderRadius: radio.md,
},

matchCorrectionItemCorrect: {
  borderColor: colors.successBorder,
  backgroundColor: colors.successBg,
},

matchCorrectionItemWrong: {
  borderColor: colors.dangerBorder,
  backgroundColor: colors.dangerBg,
},

matchCorrectionItemHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.s2,
},

matchCorrectionWord: {
  flex: 1,
  fontFamily: 'DM Sans Bold',
  fontSize: 14,
},

matchCorrectionTextCorrect: {
  color: colors.successText,
},

matchCorrectionTextWrong: {
  color: colors.dangerText,
},

matchCorrectionAnswer: {
  marginTop: spacing.s2,
  fontFamily: 'DM Sans SemiBold',
  fontSize: 14,
},

matchCorrectionUserAnswer: {
  marginTop: spacing.s2,
  color: colors.text,
  fontFamily: 'DM Sans',
  fontSize: 14,
  lineHeight: 18,
},

matchCorrectionWrongAnswer: {
  color: colors.dangerText,
  fontFamily: 'DM Sans SemiBold',
},

matchCorrectionExpectedAnswer: {
  marginTop: 2,
  color: colors.successText,
  fontFamily: 'DM Sans SemiBold',
  fontSize: 14,
  lineHeight: 18,
},
createSentenceCorrection: {
  marginTop: spacing.s4,
  paddingTop: spacing.s3,
  borderTopWidth: 1,
  borderTopColor: 'rgba(13, 27, 66, 0.12)',
},

createSentenceCorrectedBlock: {
  marginBottom: spacing.s3,
},

createSentenceCorrectedTitle: {
  color: colors.text,
  fontFamily: 'DM Sans Bold',
  fontSize: 14,
},

createSentenceCorrectedText: {
  marginTop: spacing.s1,
  color: colors.text,
  fontFamily: 'DM Sans Medium',
  fontSize: 14,
  lineHeight: 21,
},

createSentenceIssuesBlock: {},

createSentenceIssuesTitle: {
  color: colors.text,
  fontFamily: 'DM Sans Bold',
  fontSize: 14,
  marginBottom: spacing.s2,
},

createSentenceIssueItem: {
  flexDirection: 'row',
  alignItems: 'flex-start',
  gap: spacing.s2,
  marginBottom: spacing.s1,
},

createSentenceIssueText: {
  flex: 1,
  color: colors.text,
  fontFamily: 'DM Sans',
  fontSize: 14,
  lineHeight: 18,
},
dictationActions: {
  width: '100%',
  marginTop: spacing.s3,
  alignItems: 'center',
},

reviewSchedule: {
  flexDirection: 'row',
  alignItems: 'flex-start',
  gap: spacing.s2,
  marginTop: spacing.s3,
  paddingTop: spacing.s3,
  borderTopWidth: 1,
  borderTopColor: 'rgba(13, 27, 66, 0.10)',
},
reviewScheduleText: {
  flex: 1,
  fontFamily: 'DM Sans SemiBold',
  fontSize: 12,
  lineHeight: 18,
},
reviewScheduleKnown: {
  color: colors.successText,
},
reviewScheduleUnknown: {
  color: colors.sunText,
},
  headerTitle: {
    color: colors.muted,
    fontFamily: 'DM Sans SemiBold',
    fontSize: 14,
    textAlign: 'center',
  },

dictationSpeedSection: {
  width: '100%',
  marginTop: spacing.s3,
},

dictationSpeedLabel: {
  color: colors.muted,
  fontFamily: 'DM Sans SemiBold',
  fontSize: 12,
  textAlign: 'center',
},

dictationSpeedOptions: {
  flexDirection: 'row',
  justifyContent: 'center',
  flexWrap: 'wrap',
  gap: spacing.s2,
  marginTop: spacing.s2,
},

dictationSpeedButton: {
  minHeight: 38,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  paddingHorizontal: spacing.s3,
  borderWidth: 1,
  borderColor: colors.primary,
  borderRadius: radio.full,
  backgroundColor: '#FFFFFF',
},

dictationSpeedButtonActive: {
  backgroundColor: colors.primary,
  borderColor: colors.primary,
},

dictationSpeedButtonDisabled: {
  opacity: 0.55,
},

dictationSpeedButtonText: {
  color: colors.primary,
  fontFamily: 'DM Sans SemiBold',
  fontSize: 12,
},

dictationSpeedButtonTextActive: {
  color: '#FFFFFF',
},
});