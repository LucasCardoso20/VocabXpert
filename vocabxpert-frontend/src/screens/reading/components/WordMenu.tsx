import React, { useCallback, useEffect, useState } from 'react';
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

import { getListName } from '../../../i18n/listName';
import { colors } from '../../../theme/colors';
import { radio } from '../../../theme/radio';
import { getShadow } from '../../../theme/shadows';
import { spacing } from '../../../theme/spacing';
import ListNameModal from '../../lists/ListNameModal';
import {
  createList,
  createVocab,
  fetchUserLists,
  type ListItem,
} from '../../vocab/services/createVocabService';
import type { WordExplanation } from '../services/readingService';

export type TappedWord = {
  /** Posição da palavra no texto. */
  key: string;
  word: string;
  sentence: string;
  /** Onde a pessoa tocou na tela. */
  x: number;
  y: number;
};

interface Props {
  tapped: TappedWord;
  speechLocale: string;
  explain: (tapped: TappedWord) => Promise<WordExplanation>;
  onChange: (key: string, explanation: WordExplanation) => void;
  onClose: () => void;
}

const MAX_WIDTH = 320;
const GAP_FROM_TOUCH = 22;

/** Mini menu ao lado da palavra tocada: significado, pronúncia e adicionar a uma lista. */
export default function WordMenu({ tapped, speechLocale, explain, onChange, onClose }: Props) {
  const { t } = useTranslation();
  const screen = useWindowDimensions();

  const [explanation, setExplanation] = useState<WordExplanation | null>(null);
  const [explainFailed, setExplainFailed] = useState(false);

  const [pickingList, setPickingList] = useState(false);
  const [lists, setLists] = useState<ListItem[] | null>(null);
  const [namingList, setNamingList] = useState(false);
  const [savingListId, setSavingListId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadExplanation = useCallback(async () => {
    setExplainFailed(false);
    try {
      setExplanation(await explain(tapped));
    } catch {
      setExplainFailed(true);
    }
  }, [explain, tapped]);

  useEffect(() => {
    void loadExplanation();
  }, [loadExplanation]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  const speak = () => {
    void Speech.stop();
    Speech.speak(tapped.word, { language: speechLocale, rate: 0.95, pitch: 1 });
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
      });
    } catch (err: any) {
      // 409: a palavra já estava na lista, que é o resultado esperado.
      if (err?.response?.status !== 409) {
        setError(t('reading.wordMenu.addFailed'));
        setSavingListId(null);
        return;
      }
    }

    const updated = {
      ...explanation,
      savedIn: [...explanation.savedIn.filter(({ id }) => id !== list.id), list],
    };
    setExplanation(updated);
    onChange(tapped.key, updated);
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
  const left = Math.min(
    Math.max(tapped.x - width / 2, spacing.s4),
    screen.width - width - spacing.s4
  );
  // Abre para o lado com mais espaço, sem cobrir a palavra.
  const vertical =
    tapped.y < screen.height / 2
      ? { top: tapped.y + GAP_FROM_TOUCH }
      : { bottom: screen.height - tapped.y + GAP_FROM_TOUCH };

  const isOtherForm =
    explanation && explanation.word.toLowerCase() !== tapped.word.toLowerCase();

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
            <Text style={styles.word}>{tapped.word}</Text>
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
          <View style={styles.failedRow}>
            <Text style={styles.failedText}>{t('reading.wordMenu.explainFailed')}</Text>
            <Pressable onPress={loadExplanation} accessibilityRole="button" hitSlop={10}>
              <Text style={styles.link}>{t('common.retry')}</Text>
            </Pressable>
          </View>
        ) : (
          <ActivityIndicator style={styles.loading} color={colors.primary} />
        )}

        {explanation && explanation.savedIn.length > 0 ? (
          <View style={styles.savedRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            <Text style={styles.savedText}>
              {t('reading.wordMenu.savedIn', {
                lists: explanation.savedIn.map(getListName).join(', '),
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
                  const saved = explanation.savedIn.some(({ id }) => id === list.id);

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
              {explanation.savedIn.length > 0
                ? t('reading.wordMenu.addToAnother')
                : t('reading.wordMenu.add')}
            </Text>
          </Pressable>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}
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
    gap: spacing.s2,
    padding: spacing.s4,
    borderRadius: radio.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  wordRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  wordColumn: { flex: 1 },
  word: { fontFamily: 'DM Sans Bold', fontSize: 20, color: colors.text },
  baseForm: { fontFamily: 'DM Sans Medium', fontSize: 13, color: colors.muted },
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
  failedText: { flex: 1, fontFamily: 'DM Sans', fontSize: 13, color: colors.muted },
  link: { fontFamily: 'DM Sans SemiBold', fontSize: 14, color: colors.primary },

  savedRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s1 },
  savedText: { flex: 1, fontFamily: 'DM Sans Medium', fontSize: 13, color: colors.muted },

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

  picker: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.s2 },
  pickerTitle: { fontFamily: 'DM Sans Medium', fontSize: 12, color: colors.muted },
  lists: { maxHeight: 140 },
  listRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s2,
  },
  listName: { flex: 1, fontFamily: 'DM Sans Medium', fontSize: 14, color: colors.text },

  error: { fontFamily: 'DM Sans Medium', fontSize: 13, color: colors.danger },
});
