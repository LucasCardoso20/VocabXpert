import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ResultsView from '../../components/results/ResultsView';
import Button from '../../components/ui/Button';
import { IconButton } from '../../components/ui/ScreenHeader';
import StatusView from '../../components/ui/StatusView';
import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';
import { fonts } from '../../theme/typography';
import type { ListItem } from '../vocab/services/createVocabService';
import ReadingQuestions from './components/ReadingQuestions';
import SelectionBar from './components/SelectionBar';
import WordMenu, { type Selection } from './components/WordMenu';
import { getInterestLabel } from './interestLabel';
import {
  explainWord,
  fetchGlossary,
  fetchReading,
  saveReadingResult,
  translateExcerpt,
  type Glossary,
  type Reading,
  type SentenceTranslation,
  type WordExplanation,
} from './services/readingService';

const GLOSSARY_POLL_MS = 3000;

/** Palavras seguidas de uma frase, pela posição dos tokens. */
type Range = { p: number; s: number; from: number; to: number };
type Point = { x: number; y: number };

export default function ReadingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { readingId } = useLocalSearchParams<{ readingId: string }>();

  const [reading, setReading] = useState<Reading | null>(null);
  const [glossary, setGlossary] = useState<Glossary | null>(null);
  const [translations, setTranslations] = useState<SentenceTranslation[][] | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [range, setRange] = useState<Range | null>(null);
  // Onde abrir o mini menu; null enquanto a pessoa escolhe o trecho.
  const [menuAt, setMenuAt] = useState<Point | 'bottom' | null>(null);
  // Token em que a escolha do trecho começou.
  const anchor = useRef(0);
  const selecting = range !== null && menuAt === null;

  // Consultas feitas antes de o glossário ficar pronto: tocar de novo não as repete.
  const explanations = useRef(new Map<string, WordExplanation>());
  // Palavras salvas durante esta leitura, para a marca valer no texto todo.
  const [added, setAdded] = useState<Record<string, ListItem[]>>({});

  // Nota da última correção. Continua guardada enquanto a tela de finalização se fecha.
  const [result, setResult] = useState({ score: 0, total: 1 });
  const [showResult, setShowResult] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const loaded = await fetchReading(readingId);
      setReading(loaded);
      setGlossary(loaded.glossary);
      setTranslations(loaded.translations);
      setPreparing(!loaded.glossary || !loaded.translations);
    } catch {
      setFailed(true);
    }
  }, [readingId]);

  useEffect(() => {
    void load();
    return () => {
      void Speech.stop();
    };
  }, [load]);

  // O servidor prepara os significados em segundo plano na primeira leitura do texto.
  useEffect(() => {
    if (!preparing) return;

    const poll = setInterval(async () => {
      try {
        const next = await fetchGlossary(readingId);
        if (next.glossary) setGlossary(next.glossary);
        if (next.translations) setTranslations(next.translations);
        if (!next.preparing) setPreparing(false);
      } catch {
        // Sem rede agora; a próxima consulta tenta de novo.
      }
    }, GLOSSARY_POLL_MS);

    return () => clearInterval(poll);
  }, [preparing, readingId]);

  const explain = useCallback(async ({ key, kind, text, sentence }: Selection) => {
    const known = explanations.current.get(key);
    if (known) return known;

    const explanation = await (kind === 'word' ? explainWord : translateExcerpt)(text, sentence);
    explanations.current.set(key, explanation);
    return explanation;
  }, []);

  const rememberAdded = useCallback((word: string, list: ListItem) => {
    const key = word.toLowerCase();
    setAdded((current) => ({ ...current, [key]: [...(current[key] ?? []), list] }));
  }, []);

  const finishExercises = useCallback(
    (score: number, total: number) => {
      setResult({ score, total });
      setShowResult(true);
      // Sem rede, a correção continua na tela, e o texto só não fica marcado como lido.
      saveReadingResult(readingId, score, total).catch(() => undefined);
    },
    [readingId]
  );

  const clear = useCallback(() => {
    setRange(null);
    setMenuAt(null);
  }, []);

  useEffect(() => {
    if (!selecting) return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      clear();
      return true;
    });
    return () => subscription.remove();
  }, [clear, selecting]);

  const startSelecting = (p: number, s: number, i: number) => {
    anchor.current = i;
    setRange({ p, s, from: i, to: i });
    setMenuAt(null);
  };

  const pressWord = (p: number, s: number, i: number, at: Point) => {
    if (!selecting) {
      setRange({ p, s, from: i, to: i });
      setMenuAt(at);
    } else if (range.p === p && range.s === s) {
      setRange({ p, s, from: Math.min(anchor.current, i), to: Math.max(anchor.current, i) });
    } else {
      // O trecho fica dentro de uma frase: tocar em outra recomeça por ela.
      startSelecting(p, s, i);
    }
  };

  const selectSentence = () => {
    if (!range || !reading) return;
    const { tokens } = reading.paragraphs[range.p][range.s];
    setRange({ ...range, from: 0, to: tokens.length - 1 });
  };

  const selection = useMemo(
    () => (reading && range ? describe(reading, range) : null),
    [reading, range]
  );
  const sentenceTranslation = (range && translations?.[range.p]?.[range.s]) ?? null;

  const ready =
    selection?.kind === 'word'
      ? (glossary?.[selection.key] ?? null)
      : selection?.kind === 'sentence' && sentenceTranslation
        ? { ...sentenceTranslation, word: selection.text }
        : null;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/read'));

  const finish = () => {
    setShowResult(false);
    goBack();
  };

  const interest = reading && getInterestLabel(reading.interest, t);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.s2 }]}>
        <IconButton icon="arrow-back" label={t('reading.back')} onPress={goBack} />
        {reading && interest ? (
          <Text style={styles.headerText} numberOfLines={1}>
            {interest.icon} {interest.name} · {t(`levels.${reading.level.toLowerCase()}.label`)}
          </Text>
        ) : null}
      </View>

      {reading ? (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.s8 }]}
        >
          <Text style={styles.title}>{reading.title}</Text>

          <View style={styles.hint}>
            <Ionicons name="hand-left-outline" size={16} color={colors.primary} />
            <Text style={styles.hintText}>{t('reading.hint')}</Text>
          </View>

          <View style={styles.text}>
            {reading.paragraphs.map((sentences, p) => (
              <Text key={p} style={styles.paragraph}>
                {sentences.flatMap((sentence, s) =>
                  sentence.tokens.map((token, i) => {
                    const selected =
                      range?.p === p && range.s === s && i >= range.from && i <= range.to;
                    const style = selected && styles.selected;
                    const key = `${p}-${s}-${i}`;

                    if (!token.isWord) {
                      return (
                        <Text key={key} style={style}>
                          {token.text}
                        </Text>
                      );
                    }

                    return (
                      <Text
                        key={key}
                        style={style}
                        onPress={({ nativeEvent }) =>
                          pressWord(p, s, i, { x: nativeEvent.pageX, y: nativeEvent.pageY })
                        }
                        onLongPress={() => startSelecting(p, s, i)}
                        suppressHighlighting
                      >
                        {token.text}
                      </Text>
                    );
                  })
                )}
              </Text>
            ))}
          </View>

          <ReadingQuestions
            questions={reading.questions}
            onChecked={finishExercises}
            onFinish={finish}
          />
        </ScrollView>
      ) : (
        <StatusView
          mood={failed ? 'rest' : 'read'}
          message={t(failed ? 'reading.loadFailed' : 'common.loading')}
        >
          {failed ? <Button label={t('common.retry')} onPress={load} /> : null}
        </StatusView>
      )}

      {selection && selecting ? (
        <SelectionBar
          text={selection.text}
          onSelectSentence={selection.kind === 'sentence' ? undefined : selectSentence}
          onConfirm={() => setMenuAt('bottom')}
          onCancel={clear}
        />
      ) : null}

      {reading && range && selection && menuAt ? (
        <WordMenu
          key={selection.key}
          selection={selection}
          at={menuAt}
          speechLocale={reading.speechLocale}
          ready={ready}
          preparing={preparing && !(selection.kind === 'word' ? glossary : translations)}
          sentenceTranslation={sentenceTranslation?.translation ?? null}
          added={added}
          explain={explain}
          onAdded={rememberAdded}
          onSelectSentence={selectSentence}
          onSelectExcerpt={() => startSelecting(range.p, range.s, range.from)}
          onClose={clear}
        />
      ) : null}

      {/* Por cima do texto, para a correção continuar embaixo. */}
      <Modal
        visible={showResult}
        animationType="slide"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setShowResult(false)}
      >
        <ResultsView
          performance={Math.round((result.score / result.total) * 100)}
          headline={t('reading.results.completed')}
          message={t('reading.questions.score', result)}
          metrics={[
            { value: result.score, label: t('study.results.metrics.known'), tint: 2 },
            {
              value: result.total - result.score,
              label: t('reading.results.mistakes'),
              tint: 3,
            },
          ]}
          actions={
            <>
              <Button label={t('study.results.finish')} onPress={finish} />
              <Button
                variant="ghost"
                label={t('reading.results.review')}
                onPress={() => setShowResult(false)}
              />
            </>
          }
        />
      </Modal>
    </View>
  );
}

function describe(reading: Reading, { p, s, from, to }: Range): Selection {
  const sentence = reading.paragraphs[p][s];
  const isWordAt = (i: number) => sentence.tokens[i].isWord;
  const words = sentence.tokens.map((_, i) => i).filter(isWordAt);

  if (from === to) {
    return {
      key: `${p}-${s}-${from}`,
      kind: 'word',
      text: sentence.tokens[from].text,
      sentence: sentence.text,
    };
  }

  if (from <= words[0] && to >= words[words.length - 1]) {
    return { key: `${p}-${s}`, kind: 'sentence', text: sentence.text, sentence: sentence.text };
  }

  return {
    key: `${p}-${s}-${from}-${to}`,
    kind: 'excerpt',
    text: sentence.tokens
      .slice(from, to + 1)
      .map((token) => token.text)
      .join('')
      .trim(),
    sentence: sentence.text,
  };
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    paddingHorizontal: spacing.s4,
    paddingBottom: spacing.s2,
  },
  headerText: { flex: 1, fontFamily: 'DM Sans Medium', fontSize: 14, color: colors.muted },

  content: { paddingHorizontal: spacing.s5, gap: spacing.s4 },
  title: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: colors.text,
  },
  hint: { flexDirection: 'row', alignItems: 'center', gap: spacing.s2 },
  hintText: { flex: 1, fontFamily: 'DM Sans', fontSize: 14, color: colors.muted },

  text: {
    gap: spacing.s4,
    padding: spacing.s5,
    borderRadius: radio.lg,
    backgroundColor: colors.surface,
  },
  paragraph: { fontFamily: 'DM Sans', fontSize: 18, lineHeight: 31, color: colors.text },
  selected: { backgroundColor: colors.primaryMid, color: colors.primaryDark },
});
