// app/vocab/[vocabId].tsx
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as Speech from 'expo-speech';

import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { radio } from '../../src/theme/radio';

import ConfirmDeleteModal from '../../src/components/common/ConfirmDeleteModal';
import VocabNotesPanel from '../../src/screens/vocab/VocabNotesPanel';
import {
  deleteVocab,
  fetchVocabDetail,
  setVocabLearned,
  type VocabDetail,
} from '../../src/screens/vocab/services/vocabDetailService';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../../src/contexts/ProfileContext';
import {
  cacheInitialStudyExercise,
  createStudySession,
} from '../../src/screens/study/services/studyService';

type TabKey = 'examples' | 'notes';

export default function VocabDetailScreen() {
  const router = useRouter();
  const { t } = useTranslation(); // Inicialize o hook de tradução
  const { activeLanguage } = useProfile();
  const { vocabId } = useLocalSearchParams<{ vocabId: string }>();

  const [activeTab, setActiveTab] = useState<TabKey>('examples');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<VocabDetail | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const load = useCallback(async () => {
    if (!vocabId) return;

    try {
      setLoading(true);
      setError(null);

      const data = await fetchVocabDetail(vocabId);
      setDetail(data);
    } catch (e: any) {
      console.error('Erro ao carregar vocab detail:', e?.response?.data || e?.message || e);
      setError(t('vocab.detail.errors.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [vocabId, t]);

  // Recarrega sempre que a tela ganhar foco (ex: voltou de outra tela)
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const badgeText = useMemo(() => {
    // No seu backend atual eu não vi "partOfSpeech" no schema.
    // Mantemos um placeholder elegante até você adicionar no backend.
    return t('vocab.detail.badge');
  }, [t]);

  const onSpeak = useCallback(() => {
    const word = detail?.word?.trim();
    if (!word) return;

    Speech.stop();
    Speech.speak(word, {
      language: activeLanguage?.language,
      rate: 0.95,
      pitch: 1.0,
    });
  }, [activeLanguage?.language, detail?.word]);

  const [startingPractice, setStartingPractice] = useState(false);
  const onPractice = useCallback(async () => {
    if (!detail) return;

    try {
      setStartingPractice(true);

      const session = await createStudySession({
        listId: detail.listId,
        vocabId: detail.id,
        exerciseType: 'RANDOM',
        scope: 'ALL',
        limit: 1,
        direction: 'WORD_TO_TRANSLATION',
      });

      if (!session.firstExercise) throw new Error('NO_EXERCISE');

      await cacheInitialStudyExercise(session.sessionId, session.firstExercise);

      router.push({
        pathname: '/study/exercise',
        params: { sessionId: session.sessionId },
      });
    } catch (e: any) {
      console.error('Erro ao praticar palavra:', e?.response?.data || e?.message || e);
      Alert.alert(t('practiceWord.errorTitle'), t('practiceWord.errorMessage'));
    } finally {
      setStartingPractice(false);
    }
  }, [detail, router, t]);

  const [savingLearned, setSavingLearned] = useState(false);
  const onToggleLearned = useCallback(async () => {
    if (!detail) return;

    try {
      setSavingLearned(true);
      const { learnedAt } = await setVocabLearned(detail.id, !detail.learnedAt);
      setDetail((prev) => prev && { ...prev, learnedAt });
    } catch (e: any) {
      console.error('Erro ao marcar como aprendida:', e?.response?.data || e?.message || e);
      Alert.alert(t('common.error'), t('learnedVocab.failed'));
    } finally {
      setSavingLearned(false);
    }
  }, [detail, t]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !detail) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error ?? t('vocab.detail.errors.notFound')}</Text>
        <Pressable style={styles.retryBtn} onPress={load}>
          <Text style={styles.retryText}>{t('vocab.detail.retry')}</Text>
        </Pressable>
        <Pressable style={styles.backBtnInline} onPress={() => router.back()}>
          <Text style={styles.backBtnInlineText}>{t('vocab.detail.back')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.innerHeader}>
          {/* mesma largura dos botões da direita, pra manter o título centralizado */}
          <View style={styles.headerSide}>
            <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={10}>
              <Ionicons name="chevron-back" size={22} color={colors.text} />
            </Pressable>
          </View>

          <Text style={styles.innerTitle}>{t('vocab.detail.title')}</Text>

          <View style={styles.headerActions}>
            <Pressable
              style={styles.backBtn}
              onPress={() =>
                router.push({ pathname: '/vocab/edit/[vocabId]', params: { vocabId: detail.id } })
              }
              accessibilityRole="button"
              accessibilityLabel={t('editVocab.title')}
            >
              <Ionicons name="create-outline" size={22} color={colors.text} />
            </Pressable>
            <Pressable
              style={styles.backBtn}
              onPress={() => setConfirmingDelete(true)}
              accessibilityRole="button"
              accessibilityLabel={t('editVocab.delete')}
            >
              <Ionicons name="trash-outline" size={20} color={colors.danger} />
            </Pressable>
          </View>
        </View>

        {/* Hero card */}
        <View style={styles.heroCard}>
          <View style={styles.badges}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badgeText}</Text>
            </View>
            {!!detail.learnedAt && (
              <View style={[styles.badge, styles.learnedBadge]}>
                <Ionicons name="checkmark-circle" size={14} color={LEARNED_COLOR} />
                <Text style={[styles.badgeText, styles.learnedBadgeText]}>
                  {t('learnedVocab.badge')}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.word}>{detail.word}</Text>

          {/* Se você tiver fonética no backend no futuro, pluga aqui */}
          {/* <Text style={styles.phonetic}>/əkˈnɒlɪdʒ/</Text> */}

          <Text style={styles.translation}>{detail.translation ?? ''}</Text>

          <Pressable style={styles.soundPill} onPress={onSpeak}>
            <Ionicons name="volume-high-outline" size={16} color="#fff" />
            <Text style={styles.soundPillText}>{t('vocab.detail.listenPronunciation')}</Text>
          </Pressable>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <Pressable
            onPress={() => setActiveTab('examples')}
            style={[styles.tabBtn, activeTab === 'examples' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, activeTab === 'examples' && styles.tabTextActive]}>
              {t('vocab.detail.tabs.examples')}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('notes')}
            style={[styles.tabBtn, activeTab === 'notes' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, activeTab === 'notes' && styles.tabTextActive]}>
              {t('vocab.detail.tabs.notes')}
            </Text>
          </Pressable>
        </View>

        {/* Panel: exemplos */}
        {activeTab === 'examples' ? (
          <View style={{ gap: spacing.s3 }}>
            {detail.examples?.length ? (
              detail.examples.map((ex) => (
                <View key={ex.id} style={styles.exampleCard}>
                  <Text style={styles.exampleEn}>"{ex.text}"</Text>
                  {/* Seu protótipo tem EN + PT; hoje o backend retorna só text.
                      Quando você adicionar tradução do exemplo, mostramos aqui. */}
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>{t('vocab.detail.noExamples')}</Text>
            )}
          </View>
        ) : (
          <VocabNotesPanel
            vocabId={detail.id}
            notes={detail.notes}
            onChange={(update) =>
              setDetail((prev) => prev && { ...prev, notes: update(prev.notes) })
            }
          />
        )}

        <View style={styles.bottomPad}>
          <Pressable
            style={styles.primaryBtn}
            onPress={onPractice}
            disabled={startingPractice}
          >
            {startingPractice ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>{t('vocab.detail.practiceWord')}</Text>
            )}
          </Pressable>

          <Pressable
            style={styles.learnedBtn}
            onPress={onToggleLearned}
            disabled={savingLearned}
            accessibilityRole="button"
          >
            {savingLearned ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <>
                <Ionicons
                  name={detail.learnedAt ? 'refresh' : 'checkmark-circle-outline'}
                  size={20}
                  color={colors.primary}
                />
                <Text style={styles.learnedBtnText}>
                  {t(detail.learnedAt ? 'learnedVocab.unmark' : 'learnedVocab.mark')}
                </Text>
              </>
            )}
          </Pressable>
          <Text style={styles.learnedHint}>
            {t(detail.learnedAt ? 'learnedVocab.unmarkHint' : 'learnedVocab.markHint')}
          </Text>
        </View>
      </ScrollView>

      <ConfirmDeleteModal
        visible={confirmingDelete}
        title={t('editVocab.deleteTitle', { word: detail.word })}
        message={t('editVocab.deleteMessage')}
        errorMessage={t('editVocab.deleteFailed')}
        onClose={() => setConfirmingDelete(false)}
        onConfirm={async () => {
          await deleteVocab(detail.id);
          setConfirmingDelete(false);
          router.back();
        }}
      />
    </View>
  );
}

const LEARNED_COLOR = '#166534';

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: spacing.s4,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s6,
  },

  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.s5,
    gap: spacing.s3,
  },
  errorText: {
    color: colors.text,
    fontFamily: 'DM Sans Medium',
    fontSize: 14,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s2,
  },
  retryText: { color: '#fff', fontFamily: 'DM Sans SemiBold', fontSize: 13 },
  backBtnInline: { paddingVertical: spacing.s2 },
  backBtnInlineText: { color: colors.primary, fontFamily: 'DM Sans SemiBold' },

  innerHeader: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.s3,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: radio.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSide: { width: 76 },
  headerActions: { width: 76, flexDirection: 'row', gap: 4 },
  innerTitle: {
    fontSize: 16,
    color: colors.text,
    fontFamily: 'DM Sans Bold',
  },

  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: spacing.s5,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.s4,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s2,
    marginBottom: spacing.s3,
  },
  learnedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
  },
  learnedBadgeText: { color: LEARNED_COLOR },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(79,70,229,0.12)',
  },
  badgeText: {
    color: colors.primary,
    fontFamily: 'DM Sans SemiBold',
    fontSize: 12,
  },
  word: {
    fontSize: 22,
    color: colors.text,
    fontFamily: 'DM Sans Bold',
    marginBottom: spacing.s2,
  },
  translation: {
    fontSize: 15,
    color: colors.muted,
    fontFamily: 'DM Sans Medium',
    marginBottom: spacing.s4,
  },
  soundPill: {
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  soundPillText: {
    color: '#fff',
    fontFamily: 'DM Sans SemiBold',
    fontSize: 13,
  },

  tabs: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: spacing.s4,
  },
  tabBtn: {
    flex: 1,
    height: 44,
    borderRadius: 999,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabBtnActive: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  tabText: {
    fontFamily: 'DM Sans SemiBold',
    fontSize: 13,
    color: colors.muted,
  },
  tabTextActive: {
    color: colors.text,
  },

  exampleCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.s4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  exampleEn: {
    color: colors.text,
    fontFamily: 'DM Sans Medium',
    fontSize: 13.5,
    lineHeight: 19,
  },
  emptyText: {
    color: colors.muted,
    fontFamily: 'DM Sans',
    fontSize: 13,
  },

  bottomPad: { marginTop: spacing.s5 },
  primaryBtn: {
    height: 52,
    borderRadius: radio.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  learnedBtn: {
    height: 52,
    marginTop: spacing.s3,
    borderRadius: radio.full,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s2,
  },
  learnedBtnText: {
    color: colors.primary,
    fontFamily: 'DM Sans SemiBold',
    fontSize: 15,
  },
  learnedHint: {
    marginTop: spacing.s2,
    color: colors.muted,
    fontFamily: 'DM Sans',
    fontSize: 12.5,
    lineHeight: 18,
    textAlign: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontFamily: 'DM Sans SemiBold',
    fontSize: 15,
  },
});