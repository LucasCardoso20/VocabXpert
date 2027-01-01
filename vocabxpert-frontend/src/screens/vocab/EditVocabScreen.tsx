import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { getListName } from '@/src/i18n/listName';

import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';
import { fetchUserLists, type ListItem } from './services/createVocabService';
import { fetchVocabDetail, updateVocab } from './services/vocabDetailService';

const MIN_EXAMPLE_FIELDS = 3;

export default function EditVocabScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { vocabId } = useLocalSearchParams<{ vocabId: string }>();

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [lists, setLists] = useState<ListItem[]>([]);
  const [listId, setListId] = useState('');
  const [word, setWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [examples, setExamples] = useState<string[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const [vocab, userLists] = await Promise.all([fetchVocabDetail(vocabId), fetchUserLists()]);

      setLists(userLists);
      setListId(vocab.listId);
      setWord(vocab.word);
      setTranslation(vocab.translation ?? '');

      const texts = vocab.examples.map((example) => example.text);
      while (texts.length < MIN_EXAMPLE_FIELDS) texts.push('');
      setExamples(texts);
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [vocabId]);

  useEffect(() => {
    void load();
  }, [load]);

  const canSave = word.trim().length > 0 && !saving;

  const handleSave = async () => {
    if (!canSave) return;

    setSaving(true);
    setSaveError(null);
    try {
      await updateVocab(vocabId, {
        listId,
        word: word.trim(),
        translation: translation.trim() || null,
        examples: examples.map((text) => text.trim()).filter(Boolean),
      });
      router.back();
    } catch (error: any) {
      const code = error?.response?.data?.error;
      setSaveError(
        code === 'VOCAB_ALREADY_EXISTS' ? t('editVocab.duplicate') : t('editVocab.saveFailed')
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (loadFailed) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>{t('editVocab.loadFailed')}</Text>
        <Pressable style={[styles.saveBtn, styles.retryBtn]} onPress={load}>
          <Text style={styles.saveBtnText}>{t('common.retry')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>{t('addVocab.wordLabel')}</Text>
        <TextInput
          style={styles.input}
          placeholder={t('addVocab.wordPlaceholder')}
          placeholderTextColor={colors.light}
          value={word}
          onChangeText={setWord}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.label}>{t('addVocab.translationLabel')}</Text>
        <TextInput
          style={styles.input}
          placeholder={t('addVocab.translationPlaceholder')}
          placeholderTextColor={colors.light}
          value={translation}
          onChangeText={setTranslation}
        />

        <Text style={styles.label}>{t('addVocab.listLabel')}</Text>
        <View style={styles.chips}>
          {lists.map((list) => {
            const selected = list.id === listId;
            return (
              <Pressable
                key={list.id}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => setListId(list.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {getListName(list)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>{t('addVocab.examplesLabel')}</Text>
        {examples.map((example, index) => (
          <TextInput
            key={index}
            style={styles.input}
            placeholder={t('addVocab.examplePlaceholder')}
            placeholderTextColor={colors.light}
            value={example}
            onChangeText={(value) =>
              setExamples((prev) => prev.map((text, i) => (i === index ? value : text)))
            }
            multiline
          />
        ))}

        {saveError ? <Text style={styles.error}>{saveError}</Text> : null}

        <Pressable
          style={[styles.saveBtn, !canSave && styles.disabled]}
          onPress={handleSave}
          disabled={!canSave}
          accessibilityRole="button"
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveBtnText}>{t('common.save')}</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.s5, gap: spacing.s3 },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.s5,
  },
  message: { color: colors.text, fontFamily: 'DM Sans Medium', fontSize: 14, textAlign: 'center' },

  label: { fontSize: 13, color: colors.muted, fontFamily: 'DM Sans Medium' },
  input: {
    minHeight: 50,
    borderRadius: radio.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.s4,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 14,
    fontFamily: 'DM Sans',
  },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: radio.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.s4,
  },
  chipSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  chipText: { color: colors.text, fontFamily: 'DM Sans', fontSize: 14 },
  chipTextSelected: { color: colors.primary, fontFamily: 'DM Sans SemiBold' },

  error: { color: colors.danger, fontFamily: 'DM Sans Medium', fontSize: 13 },
  saveBtn: {
    marginTop: spacing.s2,
    height: 52,
    borderRadius: radio.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtn: { marginTop: spacing.s4, paddingHorizontal: spacing.s6 },
  disabled: { opacity: 0.5 },
  saveBtnText: { color: '#fff', fontSize: 15, fontFamily: 'DM Sans SemiBold' },
});
