import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getListName } from '../../../i18n/listName';
import { colors } from '../../../theme/colors';
import { radio } from '../../../theme/radio';
import { getShadow } from '../../../theme/shadows';
import { spacing } from '../../../theme/spacing';
import { fonts } from '../../../theme/typography';
import ListNameModal from '../../lists/ListNameModal';
import {
  createList,
  createVocab,
  fetchUserLists,
  type ListItem,
} from '../../vocab/services/createVocabService';
import type { WordExplanation } from '../services/readingService';

export type Selection = {
  /** Posição no texto. */
  key: string;
  kind: 'word' | 'excerpt' | 'sentence';
  text: string;
  /** Frase em que o texto escolhido está. */
  sentence: string;
};

interface Props {
  selection: Selection;
  /** Onde a pessoa tocou na tela, ou 'bottom' para abrir no rodapé. */
  at: { x: number; y: number } | 'bottom';
  speechLocale: string;
  /** Significado já preparado pelo servidor; null se ainda não chegou. */
  ready: WordExplanation | null;
  /** O servidor ainda está preparando os significados do texto. */
  preparing: boolean;
  /** Listas que receberam cada palavra nesta leitura. */
  added: Record<string, ListItem[]>;
  /** Ajuda quando a IA não consegue traduzir só o trecho. */
  sentenceTranslation: string | null;
  explain: (selection: Selection) => Promise<WordExplanation>;
  onAdded: (word: string, list: ListItem) => void;
  onSelectSentence: () => void;
  onSelectExcerpt: () => void;
  onClose: () => void;
}

const MAX_WIDTH = 320;
const GAP_FROM_TOUCH = 22;

/** Mini menu da palavra, do trecho ou da frase: significado, pronúncia e adicionar a uma lista. */
export default function WordMenu({
  selection,
  at,
  speechLocale,
  ready,
  preparing,
  sentenceTranslation,
  added,
  explain,
  onAdded,
  onSelectSentence,
  onSelectExcerpt,
  onClose,
}: Props) {
  const { t } = useTranslation();
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [live, setLive] = useState<WordExplanation | null>(null);
  // O que apareceu primeiro continua na tela: o texto não muda enquanto a pessoa lê.
  const explanation = live ?? ready;
  const savedIn = explanation
    ? [...explanation.savedIn, ...(added[explanation.word.toLowerCase()] ?? [])].filter(
        (list, index, all) => all.findIndex(({ id }) => id === list.id) === index
      )
    : [];
  const [explainFailed, setExplainFailed] = useState(false);

  const [pickingList, setPickingList] = useState(false);
  const [lists, setLists] = useState<ListItem[] | null>(null);
  const [namingList, setNamingList] = useState(false);
  const [savingListId, setSavingListId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isReady = ready !== null;
  const hasReady = useRef(isReady);
  hasReady.current = isReady;

  const loadExplanation = useCallback(async () => {
    setExplainFailed(false);
    try {
      const answer = await explain(selection);
      if (!hasReady.current) setLive(answer);
    } catch {
      setExplainFailed(true);
    }
  }, [explain, selection]);

  // Sem o significado preparado, pergunta à IA. Se ele chegar antes, a resposta é ignorada.
  useEffect(() => {
    if (!isReady) void loadExplanation();
  }, [isReady, loadExplanation]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  const speak = () => {
    void Speech.stop();
    Speech.speak(selection.text, { language: speechLocale, rate: 0.95, pitch: 1 });
  };

  const openLists = async () => {
    setPickingList(true);
    setError(null);
    try {
      setLists(await fetchUserLists());
    } catch {
      setPickingList(false);
      setError(t('reading.wordMenu.listsFailed'));
    }
  };

  const addTo = async (list: ListItem) => {
    if (!explanation || savingListId) return;

    setSavingListId(list.id);
    setError(null);
    try {
      await createVocab({
        listId: list.id,
        word: explanation.word,
        translation: explanation.translation,
        examples: explanation.examples,
        sentence: selection.sentence,
      });
    } catch (err: any) {
      // 409: a palavra já estava na lista, que é o resultado esperado.
      if (err?.response?.status !== 409) {
        setError(t('reading.wordMenu.addFailed'));
        setSavingListId(null);
        return;
      }
    }

    onAdded(explanation.word, list);
    setSavingListId(null);
    setPickingList(false);
  };

  const createListAndAdd = async (name: string) => {
    const created = await createList(name);
    setLists((current) => [created, ...(current ?? [])]);
    setNamingList(false);
    await addTo(created);
  };

  const width = Math.min(MAX_WIDTH, screen.width - 2 * spacing.s4);
  const center = at === 'bottom' ? screen.width / 2 : at.x;
  const left = Math.min(
    Math.max(center - width / 2, spacing.s4),
    screen.width - width - spacing.s4
  );
  // Abre para o lado com mais espaço, sem cobrir a palavra.
  const vertical =
    at === 'bottom'
      ? { bottom: insets.bottom + spacing.s5 }
      : at.y < screen.height / 2
        ? { top: at.y + GAP_FROM_TOUCH }
        : { bottom: screen.height - at.y + GAP_FROM_TOUCH };

  const isWord = selection.kind === 'word';
  const isOtherForm =
    isWord && explanation && explanation.word.toLowerCase() !== selection.text.toLowerCase();

  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={t('common.close')}
      />

      <View style={[styles.menu, getShadow('sh3'), { width, left }, vertical]}>
        <View style={styles.wordRow}>
          <View style={styles.wordColumn}>
            <Text style={isWord ? styles.word : styles.phrase} numberOfLines={isWord ? undefined : 4}>
              {selection.text}
            </Text>
            {isOtherForm ? <Text style={styles.baseForm}>{explanation.word}</Text> : null}
          </View>
          <Pressable
            style={styles.speakButton}
            onPress={speak}
            accessibilityRole="button"
            accessibilityLabel={t('reading.wordMenu.listen')}
          >
            <Ionicons name="volume-high" size={22} color={colors.primary} />
          </Pressable>
        </View>

        {explanation ? (
          <Text style={styles.translation}>{explanation.translation}</Text>
        ) : explainFailed ? (
          <>
            {selection.kind === 'excerpt' && sentenceTranslation ? (
              <Text style={styles.failedText}>
                {t('reading.wordMenu.wholeSentenceMeans', { translation: sentenceTranslation })}
              </Text>
            ) : null}
            <View style={styles.failedRow}>
              <Text style={[styles.failedText, styles.flex]}>
                {t(preparing ? 'reading.wordMenu.preparing' : 'reading.wordMenu.explainFailed')}
              </Text>
              <Pressable onPress={loadExplanation} accessibilityRole="button" hitSlop={10}>
                <Text style={styles.link}>{t('common.retry')}</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <ActivityIndicator style={styles.loading} color={colors.primary} />
        )}

        {savedIn.length > 0 ? (
          <View style={styles.savedRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            <Text style={styles.savedText}>
              {t('reading.wordMenu.savedIn', {
                lists: savedIn.map(getListName).join(', '),
              })}
            </Text>
          </View>
        ) : null}

        {explanation && pickingList ? (
          <View style={styles.picker}>
            <Text style={styles.pickerTitle}>{t('reading.wordMenu.chooseList')}</Text>
            {lists ? (
              <ScrollView style={styles.lists} keyboardShouldPersistTaps="handled">
                {lists.map((list) => {
                  const saved = savedIn.some(({ id }) => id === list.id);

                  return (
                    <Pressable
                      key={list.id}
                      style={styles.listRow}
                      onPress={() => addTo(list)}
                      disabled={saved || savingListId !== null}
                      accessibilityRole="button"
                    >
                      <Text style={styles.listName} numberOfLines={1}>
                        {getListName(list)}
                      </Text>
                      {savingListId === list.id ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                      ) : (
                        <Ionicons
                          name={saved ? 'checkmark' : 'add'}
                          size={20}
                          color={saved ? colors.success : colors.primary}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : (
              <ActivityIndicator style={styles.loading} color={colors.primary} />
            )}
            <Pressable
              style={styles.listRow}
              onPress={() => setNamingList(true)}
              disabled={savingListId !== null}
              accessibilityRole="button"
            >
              <Text style={styles.link}>{t('reading.wordMenu.newList')}</Text>
            </Pressable>
          </View>
        ) : explanation ? (
          <Pressable style={styles.addButton} onPress={openLists} accessibilityRole="button">
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={styles.addText}>
              {savedIn.length > 0
                ? t('reading.wordMenu.addToAnother')
                : t('reading.wordMenu.add')}
            </Text>
          </Pressable>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {selection.kind !== 'sentence' && !pickingList ? (
          <View style={styles.extendRow}>
            {isWord ? (
              <Pressable
                style={styles.extendButton}
                onPress={onSelectExcerpt}
                accessibilityRole="button"
              >
                <Text style={styles.link}>{t('reading.wordMenu.selectExcerpt')}</Text>
              </Pressable>
            ) : null}
            <Pressable
              style={styles.extendButton}
              onPress={onSelectSentence}
              accessibilityRole="button"
            >
              <Text style={styles.link}>{t('reading.wordMenu.wholeSentence')}</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <ListNameModal
        visible={namingList}
        title={t('addVocab.modals.createListTitle')}
        confirmLabel={t('addVocab.modals.create')}
        errorMessage={t('addVocab.alerts.createListFailed')}
        onClose={() => setNamingList(false)}
        onSave={createListAndAdd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: colors.primaryMid,
    gap: spacing.s2,
    padding: spacing.s4,
    borderRadius: radio.lg,
    backgroundColor: colors.surface,
  },

  wordRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  wordColumn: { flex: 1 },
  word: { fontFamily: fonts.display, fontSize: 20, color: colors.text },
  phrase: { fontFamily: 'DM Sans SemiBold', fontSize: 16, lineHeight: 22, color: colors.text },
  baseForm: { fontFamily: 'DM Sans Medium', fontSize: 14, color: colors.muted },
  speakButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radio.full,
    backgroundColor: colors.primaryLight,
  },

  translation: { fontFamily: 'DM Sans Medium', fontSize: 16, lineHeight: 22, color: colors.text },
  loading: { alignSelf: 'flex-start', marginVertical: spacing.s2 },
  failedRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  flex: { flex: 1 },
  failedText: { fontFamily: 'DM Sans', fontSize: 14, color: colors.muted },
  link: { fontFamily: 'DM Sans SemiBold', fontSize: 14, color: colors.primary },

  savedRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s1 },
  savedText: { flex: 1, fontFamily: 'DM Sans Medium', fontSize: 14, color: colors.muted },

  addButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s1,
    marginTop: spacing.s1,
    borderRadius: radio.full,
    backgroundColor: colors.primary,
  },
  addText: { fontFamily: 'DM Sans SemiBold', fontSize: 14, color: '#fff' },

  extendRow: { flexDirection: 'row', justifyContent: 'space-around', gap: spacing.s3 },
  extendButton: { minHeight: 44, justifyContent: 'center' },

  picker: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.s2 },
  pickerTitle: { fontFamily: 'DM Sans Medium', fontSize: 13, color: colors.muted },
  lists: { maxHeight: 140 },
  listRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s2,
  },
  listName: { flex: 1, fontFamily: 'DM Sans Medium', fontSize: 14, color: colors.text },

  error: { fontFamily: 'DM Sans Medium', fontSize: 14, color: colors.danger },
});
