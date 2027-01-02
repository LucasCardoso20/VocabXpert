import React, { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { getListName } from '@/src/i18n/listName';

import Button from '../../components/ui/Button';
import Chip from '../../components/ui/Chip';
import StatusView from '../../components/ui/StatusView';
import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { fonts } from '../../theme/typography';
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
      <StatusView mood="think" message={t('common.loading')} />
    );
  }

  if (loadFailed) {
    return (
      <StatusView mood="rest" message={t('editVocab.loadFailed')}>
        <Button label={t('common.retry')} onPress={load} />
      </StatusView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t('editVocab.title')}</Text>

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
          {lists.map((list) => (
            <Chip
              key={list.id}
              label={getListName(list)}
              selected={list.id === listId}
              onPress={() => setListId(list.id)}
            />
          ))}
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

        <Button
          style={styles.saveBtn}
          label={t('common.save')}
          onPress={handleSave}
          loading={saving}
          disabled={!canSave}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.s5, gap: spacing.s3 },

  saveBtn: { marginTop: spacing.s3 },
  title: {
    marginBottom: spacing.s2,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: colors.text,
  },

  label: { fontSize: 14, color: colors.muted, fontFamily: 'DM Sans Medium' },
  input: {
    minHeight: 50,
    borderRadius: radio.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.s4,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 16,
    fontFamily: 'DM Sans',
  },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },

  error: { color: colors.danger, fontFamily: 'DM Sans Medium', fontSize: 14 },
});
