import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';
import type { ListItem } from '../vocab/services/createVocabService';
import ReadingQuestions from './components/ReadingQuestions';
import WordMenu, { type TappedWord } from './components/WordMenu';
import { getInterestLabel } from './interestLabel';
import {
  explainWord,
  fetchGlossary,
  fetchReading,
  saveReadingResult,
  type Glossary,
  type Reading,
  type WordExplanation,
} from './services/readingService';

const GLOSSARY_POLL_MS = 3000;

export default function ReadingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { readingId } = useLocalSearchParams<{ readingId: string }>();

  const [reading, setReading] = useState<Reading | null>(null);
  const [glossary, setGlossary] = useState<Glossary | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tapped, setTapped] = useState<TappedWord | null>(null);

  // Consultas feitas antes de o glossário ficar pronto: tocar de novo não as repete.
  const explanations = useRef(new Map<string, WordExplanation>());
  // Palavras salvas durante esta leitura, para a marca valer no texto todo.
  const [added, setAdded] = useState<Record<string, ListItem[]>>({});

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const loaded = await fetchReading(readingId);
      setReading(loaded);
      setGlossary(loaded.glossary);
      setPreparing(!loaded.glossary);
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
        if (!next.preparing) setPreparing(false);
      } catch {
        // Sem rede agora; a próxima consulta tenta de novo.
      }
    }, GLOSSARY_POLL_MS);

    return () => clearInterval(poll);
  }, [preparing, readingId]);

  const explain = useCallback(async ({ key, word, sentence }: TappedWord) => {
    const known = explanations.current.get(key);
    if (known) return known;

    const explanation = await explainWord(word, sentence);
    explanations.current.set(key, explanation);
    return explanation;
  }, []);

  const rememberAdded = useCallback((word: string, list: ListItem) => {
    const key = word.toLowerCase();
    setAdded((current) => ({ ...current, [key]: [...(current[key] ?? []), list] }));
  }, []);

  const saveResult = useCallback(
    (score: number, total: number) => {
      // Sem rede, a correção continua na tela, e o texto só não fica marcado como lido.
      saveReadingResult(readingId, score, total).catch(() => undefined);
    },
    [readingId]
  );

  const closeMenu = useCallback(() => setTapped(null), []);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/read'));

  const interest = reading && getInterestLabel(reading.interest, t);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.s2 }]}>
        <Pressable
          style={styles.backButton}
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel={t('reading.back')}
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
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
                    if (!token.isWord) return token.text;

                    const key = `${p}-${s}-${i}`;
                    const open = ({ nativeEvent }: GestureResponderEvent) =>
                      setTapped({
                        key,
                        word: token.text,
                        sentence: sentence.text,
                        x: nativeEvent.pageX,
                        y: nativeEvent.pageY,
                      });

                    return (
                      <Text
                        key={key}
                        style={tapped?.key === key && styles.tappedWord}
                        onPress={open}
                        onLongPress={open}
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

          <ReadingQuestions questions={reading.questions} onChecked={saveResult} />
        </ScrollView>
      ) : (
        <View style={styles.center}>
          {failed ? (
            <>
              <Text style={styles.errorText}>{t('reading.loadFailed')}</Text>
              <Pressable onPress={load} accessibilityRole="button" hitSlop={10}>
                <Text style={styles.link}>{t('common.retry')}</Text>
              </Pressable>
            </>
          ) : (
            <ActivityIndicator size="large" color={colors.primary} />
          )}
        </View>
      )}

      {reading && tapped ? (
        <WordMenu
          key={tapped.key}
          tapped={tapped}
          speechLocale={reading.speechLocale}
          ready={glossary?.[tapped.key] ?? null}
          preparing={preparing}
          added={added}
          explain={explain}
          onAdded={rememberAdded}
          onClose={closeMenu}
        />
      ) : null}
    </View>
  );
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
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1, fontFamily: 'DM Sans Medium', fontSize: 13, color: colors.muted },

  content: { paddingHorizontal: spacing.s5, gap: spacing.s4 },
  title: { fontFamily: 'DM Sans Bold', fontSize: 26, lineHeight: 33, color: colors.text },
  hint: { flexDirection: 'row', alignItems: 'center', gap: spacing.s2 },
  hintText: { flex: 1, fontFamily: 'DM Sans', fontSize: 13, color: colors.muted },

  text: {
    gap: spacing.s4,
    padding: spacing.s5,
    borderRadius: radio.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  paragraph: { fontFamily: 'DM Sans', fontSize: 18, lineHeight: 31, color: colors.text },
  tappedWord: { backgroundColor: colors.primaryMid, color: colors.primaryDark },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.s3 },
  errorText: { fontFamily: 'DM Sans Medium', fontSize: 14, color: colors.text },
  link: { fontFamily: 'DM Sans SemiBold', fontSize: 14, color: colors.primary },
});
