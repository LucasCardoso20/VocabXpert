import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { appStorage } from '../../src/storage/appStorage';
import apiClient from '../../src/api/client';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { radio } from '../../src/theme/radio';

import {
  createList,
  fetchUserLists,
  previewFromTranslation,
  previewVocab,
  type ListItem,
  type WordOption,
} from '../../src/screens/vocab/services/createVocabService';

import { getFlag } from '../../src/components/layout/HomeHeader';
import { useProfile } from '../../src/contexts/ProfileContext';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { getListName } from '@/src/i18n/listName';

type CreateVocabPayload = {
  listId: string;
  word: string;
  translation?: string;
  examples?: string[];
};

async function createVocab(payload: CreateVocabPayload) {
  const userId = await appStorage.getItem('x-user-id');

  if (!userId) throw new Error('USER_ID_NOT_FOUND');

  const { data } = await apiClient.post(
    '/vocabs',
    {
      listId: payload.listId,
      word: payload.word.trim(),
      translation: payload.translation?.trim() || undefined,
      examples: (payload.examples ?? []).map((t) => t.trim()).filter(Boolean).slice(0, 5),
    },
    {
      headers: { 'x-user-id': userId },
      timeout: 25000,
    }
  );

  return data;
}

/** Campo que a pessoa preenche. O outro, com os exemplos, é preenchido pela IA. */
type Source = 'word' | 'translation';
type LookupStatus = 'idle' | 'loading' | 'notFound' | 'failed';

const LOOKUP_DELAY_MS = 650;
const NO_EXAMPLES = ['', '', ''];

const toExampleFields = (texts: string[]) =>
  NO_EXAMPLES.map((empty, index) => texts[index]?.trim() ?? empty);

/** Uma letra latina é só o começo da palavra, mas "猫" já é uma palavra. */
const isLongEnough = (term: string) => term.length >= 2 || /[^\u0000-\u024f]/.test(term);

export default function CreateVocabScreen() {
  const router = useRouter();
  const { t } = useTranslation(); // Inicialize o hook de tradução
  const { profile, activeLanguage } = useProfile();
  const { listId: listIdFromParams } = useLocalSearchParams<{ listId?: string }>();

  const [lists, setLists] = useState<ListItem[]>([]);
  const [loadingLists, setLoadingLists] = useState(true);

  const [selectedListId, setSelectedListId] = useState('');
  const [listPickerOpen, setListPickerOpen] = useState(false);

  const [createListOpen, setCreateListOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [creatingList, setCreatingList] = useState(false);

  const [word, setWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [examples, setExamples] = useState<string[]>(NO_EXAMPLES);

  const [source, setSource] = useState<Source>('word');
  const [lookupStatus, setLookupStatus] = useState<LookupStatus>('idle');
  const [options, setOptions] = useState<WordOption[]>([]);

  // O que a pessoa escreveu à mão nunca é trocado pelo preenchimento automático.
  const resultEdited = useRef(false);
  const examplesEdited = useRef(false);
  const [saving, setSaving] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLookup = useRef(0);
  const sourceInput = useRef<TextInput>(null);

  const selectedListName = useMemo(() => {
    const selected = lists.find((l) => l.id === selectedListId);

    return selected ? getListName(selected) : t('addVocab.selectListPlaceholder');
  }, [lists, selectedListId, t]);

  const loadLists = useCallback(async () => {
    setLoadingLists(true);
    try {
      const data = await fetchUserLists();
      setLists(data);

      const preferred =
        listIdFromParams ? data.find((l) => l.id === String(listIdFromParams)) : null;

      const fallback = data.find((l) => l.isDefault) || data[0];

      setSelectedListId((preferred ?? fallback)?.id ?? '');
    } catch (e) {
      console.error('Erro ao carregar listas:', e);
      Alert.alert(t('addVocab.alerts.errorTitle'), t('addVocab.alerts.loadListsFailed'));
    } finally {
      setLoadingLists(false);
    }
  }, [t]);

  useEffect(() => {
    loadLists();
  }, [loadLists]);

  const setExampleAt = (index: number, value: string) => {
    const next = examples.map((text, i) => (i === index ? value : text));
    examplesEdited.current = next.some((text) => text.trim().length > 0);
    setExamples(next);
  };

  const fillExamples = (texts: string[]) => {
    if (!examplesEdited.current) setExamples(toExampleFields(texts));
  };

  /** Descarta a busca agendada e a resposta de uma busca em andamento. */
  const cancelLookup = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = null;
    lastLookup.current += 1;
  }, []);

  useEffect(() => cancelLookup, [cancelLookup]);

  const runLookup = async (from: Source, term: string) => {
    cancelLookup();
    const lookup = lastLookup.current;
    setLookupStatus('loading');

    try {
      if (from === 'word') {
        const preview = await previewVocab(term);
        if (lookup !== lastLookup.current) return;

        if (!resultEdited.current) setTranslation(preview.translation);
        fillExamples(preview.examples);
      } else {
        const found = await previewFromTranslation(term);
        if (lookup !== lastLookup.current) return;

        setOptions(found);
        if (found.length === 0) {
          setLookupStatus('notFound');
          return;
        }
        if (!resultEdited.current) {
          setWord(found[0].word);
          fillExamples(found[0].examples);
        }
      }
      setLookupStatus('idle');
    } catch (e) {
      if (lookup !== lastLookup.current) return;
      console.warn('Preenchimento automático falhou:', e);
      setLookupStatus('failed');
    }
  };

  /** O texto de origem mudou: limpa o que foi preenchido para o texto anterior e busca de novo. */
  const startFrom = (from: Source, text: string, delay: number) => {
    cancelLookup();
    setOptions([]);
    fillExamples([]);
    setLookupStatus('idle');

    if (from === 'word') {
      setWord(text);
      if (!resultEdited.current) setTranslation('');
    } else {
      setTranslation(text);
      if (!resultEdited.current) setWord('');
    }

    const term = text.trim();
    if (isLongEnough(term)) {
      debounceRef.current = setTimeout(() => void runLookup(from, term), delay);
    }
  };

  const editResult = (text: string) => {
    resultEdited.current = text.trim().length > 0;

    if (source === 'word') {
      setTranslation(text);
      return;
    }
    // Os exemplos usam a palavra antiga. Vazios, o servidor cria outros ao salvar.
    setWord(text);
    fillExamples([]);
  };

  const sourceText = source === 'word' ? word : translation;

  /** Busca já, sem esperar a pausa na digitação. */
  const flushLookup = () => {
    if (debounceRef.current) void runLookup(source, sourceText.trim());
  };

  const swap = () => {
    const next: Source = source === 'word' ? 'translation' : 'word';
    const nextText = next === 'word' ? word : translation;

    resultEdited.current = false;
    setSource(next);
    // Sem resultado ainda, o que foi digitado passa a valer no outro idioma.
    startFrom(next, nextText.trim() ? nextText : sourceText, 0);
    sourceInput.current?.focus();
  };

  const chooseOption = (option: WordOption) => {
    resultEdited.current = false;
    setWord(option.word);
    fillExamples(option.examples);
  };

  const canSubmit = useMemo(() => {
    return !!selectedListId && word.trim().length > 0 && !saving;
  }, [selectedListId, word, saving]);

  const handleCreateNewList = useCallback(async () => {
    const name = newListName.trim();
    if (!name) {
      Alert.alert(t('addVocab.alerts.attentionTitle'), t('addVocab.alerts.listNameRequired'));
      return;
    }

    try {
      setCreatingList(true);
      const created = await createList(name);
      setLists((prev) => [created, ...prev]);
      setSelectedListId(created.id);
      setNewListName('');
      setCreateListOpen(false);
    } catch (e) {
      console.error('Erro ao criar lista:', e);
      Alert.alert(t('addVocab.alerts.errorTitle'), t('addVocab.alerts.createListFailed'));
    } finally {
      setCreatingList(false);
    }
  }, [newListName, t]);

  const handleSave = useCallback(async () => {
    if (!canSubmit) return;

    try {
      setSaving(true);

      await createVocab({
        listId: selectedListId,
        word,
        translation: translation.trim() || undefined,
        examples: examples.map((t) => t.trim()).filter(Boolean),
      });

      Alert.alert(t('addVocab.alerts.successTitle'), t('addVocab.alerts.successMessage'));
      router.back();
    } catch (err: any) {
      const status = err?.response?.status;
      const apiError = err?.response?.data?.error;

      if (status === 409 || apiError === 'VOCAB_ALREADY_EXISTS') {
        Alert.alert(t('addVocab.alerts.duplicateTitle'), t('addVocab.alerts.duplicateMessage'));
        return;
      }

      if (status === 404 && apiError === 'LIST_NOT_FOUND') {
        Alert.alert(t('addVocab.alerts.errorTitle'), t('addVocab.alerts.listNotFound'));
        return;
      }

      console.error('Erro ao salvar vocab:', err?.response?.data || err?.message || err);
      Alert.alert(t('addVocab.alerts.errorTitle'), t('addVocab.alerts.saveFailed'));
    } finally {
      setSaving(false);
    }
  }, [canSubmit, selectedListId, word, translation, examples, router, t]);

  if (loadingLists) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const target: Source = source === 'word' ? 'translation' : 'word';
  const swapLabel = t(`addVocab.swap.${source === 'word' ? 'toTranslation' : 'toWord'}`);

  const renderFieldLabel = (field: Source) => (
    <View style={styles.pairLabel}>
      <Text style={styles.label}>{t(`addVocab.${field}Label`)}</Text>
      <Text style={styles.flag}>
        {getFlag(field === 'word' ? activeLanguage?.language : profile?.nativeLanguage)}
      </Text>
      {field === target && lookupStatus === 'loading' ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : null}
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>{t('addVocab.title')}</Text>

      <View style={styles.pair}>
        <View style={styles.pairField}>
          {renderFieldLabel(source)}
          <TextInput
            ref={sourceInput}
            style={styles.pairInput}
            placeholder={t(
              source === 'word'
                ? 'addVocab.wordPlaceholder'
                : 'addVocab.translationFirstPlaceholder'
            )}
            placeholderTextColor={colors.light}
            value={sourceText}
            onChangeText={(text) => startFrom(source, text, LOOKUP_DELAY_MS)}
            onBlur={flushLookup}
            autoCapitalize="none"
            autoCorrect={source === 'translation'}
            maxLength={120}
            accessibilityLabel={t(`addVocab.${source}Label`)}
          />
        </View>

        <View style={styles.swapRow}>
          <View style={styles.divider} />
          <Pressable
            style={({ pressed }) => [styles.swapBtn, pressed && styles.swapBtnPressed]}
            onPress={swap}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={swapLabel}
          >
            <Ionicons name="swap-vertical" size={20} color={colors.primary} />
          </Pressable>
        </View>

        <View style={styles.pairField}>
          {renderFieldLabel(target)}
          <TextInput
            style={styles.pairInput}
            placeholder={t(
              lookupStatus === 'loading'
                ? 'addVocab.lookup.loading'
                : `addVocab.${target}Placeholder`
            )}
            placeholderTextColor={colors.light}
            value={target === 'word' ? word : translation}
            onChangeText={editResult}
            autoCapitalize="none"
            autoCorrect={target === 'translation'}
            maxLength={120}
            accessibilityLabel={t(`addVocab.${target}Label`)}
          />
        </View>
      </View>

      {lookupStatus === 'failed' || lookupStatus === 'notFound' ? (
        <View style={styles.rowBetween} accessibilityLiveRegion="polite">
          <Text style={styles.lookupMessage}>{t(`addVocab.lookup.${lookupStatus}`)}</Text>
          {lookupStatus === 'failed' ? (
            <Pressable
              onPress={() => void runLookup(source, sourceText.trim())}
              hitSlop={12}
              accessibilityRole="button"
            >
              <Text style={styles.linkText}>{t('addVocab.lookup.retry')}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {options.length > 1 ? (
        <View style={styles.meanings}>
          <Text style={styles.label}>{t('addVocab.lookup.meanings')}</Text>
          <View style={styles.meaningsRow}>
            {options.map((option) => {
              const selected = option.word === word;
              return (
                <Pressable
                  key={option.word}
                  style={[styles.meaning, selected && styles.meaningSelected]}
                  onPress={() => chooseOption(option)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                >
                  <Text style={[styles.meaningWord, selected && styles.meaningWordSelected]}>
                    {option.word}
                  </Text>
                  {option.hint ? <Text style={styles.meaningHint}>{option.hint}</Text> : null}
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {source === 'word' && !sourceText ? (
        <Pressable style={styles.swapHint} onPress={swap} accessibilityRole="button">
          <Text style={styles.linkText}>{swapLabel}</Text>
        </Pressable>
      ) : null}

      <View style={styles.rowBetween}>
        <Text style={styles.label}>{t('addVocab.listLabel')}</Text>
        <Pressable onPress={() => setCreateListOpen(true)} hitSlop={10}>
          <Text style={styles.linkText}>{t('addVocab.newListLink')}</Text>
        </Pressable>
      </View>

      <Pressable style={styles.selectBtn} onPress={() => setListPickerOpen(true)}>
        <Text style={styles.selectText} numberOfLines={1}>
          {selectedListName}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.muted} />
      </Pressable>

      <Text style={[styles.label, { marginTop: spacing.s2 }]}>{t('addVocab.examplesLabel')}</Text>
      {examples.map((ex, idx) => (
        <TextInput
          key={`ex-${idx}`}
          style={[styles.input, styles.exampleInput]}
          placeholder={t('addVocab.examplePlaceholder', { number: idx + 1 })}
          placeholderTextColor={colors.light}
          value={ex}
          onChangeText={(v) => setExampleAt(idx, v)}
          multiline
        />
      ))}

      <Pressable
        style={[styles.saveBtn, !canSubmit && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={!canSubmit}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveBtnText}>{t('addVocab.saveButton')}</Text>
        )}
      </Pressable>

      <Pressable style={styles.cancelBtnInline} onPress={() => router.back()}>
        <Text style={styles.cancelBtnInlineText}>{t('addVocab.cancelButton')}</Text>
      </Pressable>

      {/* Modal: selecionar lista */}
      <Modal
        visible={listPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setListPickerOpen(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{t('addVocab.modals.selectListTitle')}</Text>

            <ScrollView style={{ maxHeight: 360 }} contentContainerStyle={{ paddingVertical: 6 }}>
              {lists.map((list) => {
                const active = list.id === selectedListId;
                return (
                  <Pressable
                    key={list.id}
                    style={[styles.listItem, active && styles.listItemActive]}
                    onPress={() => {
                      setSelectedListId(list.id);
                      setListPickerOpen(false);
                    }}
                  >
                    <Text style={[styles.listItemText, active && styles.listItemTextActive]}>
                      {getListName(list)}
                      {list.isDefault ? t('addVocab.modals.defaultSuffix') : ''}
                    </Text>
                    {active ? <Ionicons name="checkmark" size={16} color={colors.primary} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable style={styles.modalCloseBtn} onPress={() => setListPickerOpen(false)}>
              <Text style={styles.modalCloseBtnText}>{t('addVocab.modals.close')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Modal: criar lista */}
      <Modal
        visible={createListOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateListOpen(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{t('addVocab.modals.createListTitle')}</Text>

            <TextInput
              style={styles.input}
              placeholder={t('addVocab.modals.listNamePlaceholder')}
              placeholderTextColor={colors.light}
              value={newListName}
              onChangeText={setNewListName}
              autoCapitalize="sentences"
            />

            <View style={styles.modalActionsRow}>
              <Pressable
                style={[styles.modalSecondaryBtn, { flex: 1 }]}
                onPress={() => setCreateListOpen(false)}
                disabled={creatingList}
              >
                <Text style={styles.modalSecondaryBtnText}>{t('addVocab.modals.cancel')}</Text>
              </Pressable>

              <Pressable
                style={[styles.modalPrimaryBtn, { flex: 1 }]}
                onPress={handleCreateNewList}
                disabled={creatingList}
              >
                {creatingList ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.modalPrimaryBtnText}>{t('addVocab.modals.create')}</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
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
  },

  title: {
    fontSize: 22,
    color: colors.text,
    fontFamily: 'DM Sans Bold',
    marginBottom: spacing.s2,
  },

  label: { fontSize: 13, color: colors.muted, fontFamily: 'DM Sans Medium' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkText: { color: colors.primary, fontFamily: 'DM Sans SemiBold', fontSize: 13 },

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
  exampleInput: { minHeight: 56 },

  pair: {
    borderRadius: radio.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pairField: { paddingHorizontal: spacing.s4, paddingVertical: spacing.s3 },
  pairLabel: { height: 20, flexDirection: 'row', alignItems: 'center', gap: spacing.s2 },
  flag: { fontSize: 15 },
  pairInput: {
    minHeight: 44,
    marginRight: 52, // espaço do botão de troca
    paddingVertical: spacing.s2,
    color: colors.text,
    fontSize: 18,
    fontFamily: 'DM Sans Medium',
  },

  // O botão fica sobre a linha que separa os dois campos.
  swapRow: { height: 1, justifyContent: 'center', zIndex: 1 },
  divider: { height: 1, backgroundColor: colors.border },
  swapBtn: {
    position: 'absolute',
    right: spacing.s4,
    width: 44,
    height: 44,
    borderRadius: radio.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapBtnPressed: { backgroundColor: colors.primaryMid },
  swapHint: { minHeight: 32, justifyContent: 'center' },
  lookupMessage: {
    flex: 1,
    marginRight: spacing.s3,
    color: colors.muted,
    fontSize: 13,
    fontFamily: 'DM Sans Medium',
  },

  meanings: { gap: spacing.s2 },
  meaningsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  meaning: {
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: radio.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.s3,
    paddingVertical: spacing.s2,
  },
  meaningSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  meaningWord: { color: colors.text, fontFamily: 'DM Sans SemiBold', fontSize: 14 },
  meaningWordSelected: { color: colors.primary },
  meaningHint: { color: colors.muted, fontFamily: 'DM Sans', fontSize: 12 },

  selectBtn: {
    height: 50,
    borderRadius: radio.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.s4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectText: { flex: 1, marginRight: spacing.s2, color: colors.text, fontSize: 14, fontFamily: 'DM Sans' },

  saveBtn: {
    marginTop: spacing.s2,
    height: 52,
    borderRadius: radio.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 20,
    elevation: 3,
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { color: '#fff', fontSize: 15, fontFamily: 'DM Sans SemiBold' },

  cancelBtnInline: {
    height: 44,
    borderRadius: radio.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnInlineText: {
    color: colors.primary,
    fontSize: 15,
    fontFamily: 'DM Sans SemiBold',
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(13,27,42,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.s5,
  },
  modal: {
    width: '100%',
    borderRadius: 20,
    backgroundColor: colors.surface,
    padding: spacing.s4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: { fontSize: 16, color: colors.text, fontFamily: 'DM Sans Bold', marginBottom: spacing.s3 },

  listItem: {
    minHeight: 44,
    borderRadius: 12,
    paddingHorizontal: spacing.s3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listItemActive: { backgroundColor: 'rgba(79,70,229,0.10)' },
  listItemText: { color: colors.text, fontFamily: 'DM Sans', fontSize: 14 },
  listItemTextActive: { fontFamily: 'DM Sans SemiBold' },

  modalCloseBtn: {
    marginTop: spacing.s3,
    height: 44,
    borderRadius: radio.full,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseBtnText: { color: colors.text, fontFamily: 'DM Sans SemiBold', fontSize: 14 },

  modalActionsRow: { flexDirection: 'row', gap: spacing.s2, marginTop: spacing.s3 },
  modalSecondaryBtn: {
    height: 44,
    borderRadius: radio.full,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSecondaryBtnText: { color: colors.text, fontFamily: 'DM Sans SemiBold', fontSize: 14 },

  modalPrimaryBtn: {
    height: 44,
    borderRadius: radio.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryBtnText: { color: '#fff', fontFamily: 'DM Sans SemiBold', fontSize: 14 },
});