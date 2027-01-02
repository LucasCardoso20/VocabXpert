import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { fonts } from '../../src/theme/typography';
import { radio } from '../../src/theme/radio';

import Button from '../../src/components/ui/Button';
import ScreenHeader, { IconButton } from '../../src/components/ui/ScreenHeader';
import SpeakButton from '../../src/components/ui/SpeakButton';
import StatusView from '../../src/components/ui/StatusView';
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
  const insets = useSafeAreaInsets();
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

  // Ao voltar de outra tela, a palavra continua visível enquanto recarrega.
  if (loading && !detail) {
    return (
      <View style={styles.screen}>
        <ScreenHeader />
        <StatusView mood="think" message={t('common.loading')} />
      </View>
    );
  }

  if (error || !detail) {
    return (
      <View style={styles.screen}>
        <ScreenHeader />
        <StatusView mood="rest" message={error ?? t('vocab.detail.errors.notFound')}>
          <Button label={t('vocab.detail.retry')} onPress={load} />
        </StatusView>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader>
        <IconButton
          icon="create-outline"
          label={t('editVocab.title')}
          onPress={() =>
            router.push({ pathname: '/vocab/edit/[vocabId]', params: { vocabId: detail.id } })
          }
        />
        <IconButton
          icon="trash-outline"
          label={t('editVocab.delete')}
          color={colors.dangerText}
          onPress={() => setConfirmingDelete(true)}
        />
      </ScreenHeader>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.s6 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroText}>
            <Text style={styles.word} accessibilityRole="header">
              {detail.word}
            </Text>
            <Text style={styles.translation}>{detail.translation ?? ''}</Text>
            {detail.learnedAt ? (
              <View style={styles.learnedBadge}>
                <Ionicons name="checkmark-circle" size={16} color={colors.mintText} />
                <Text style={styles.learnedBadgeText}>{t('learnedVocab.badge')}</Text>
              </View>
            ) : null}
          </View>
          <SpeakButton
            word={detail.word}
            language={activeLanguage?.language}
            size={60}
            background={colors.sun}
          />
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
                  <Text style={styles.exampleEn}>{ex.text}</Text>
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
          <Button
            label={t('vocab.detail.practiceWord')}
            icon="flash"
            onPress={onPractice}
            loading={startingPractice}
          />
          <Button
            variant="soft"
            label={t(detail.learnedAt ? 'learnedVocab.unmark' : 'learnedVocab.mark')}
            icon={detail.learnedAt ? 'refresh' : 'checkmark-circle-outline'}
            onPress={onToggleLearned}
            loading={savingLearned}
          />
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingHorizontal: spacing.s5, paddingTop: spacing.s2 },

  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s4,
    minHeight: 168,
    padding: spacing.s6,
    marginBottom: spacing.s5,
    borderRadius: radio.xl,
    backgroundColor: colors.primary,
  },
  heroText: { flex: 1, gap: spacing.s1 },
  word: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.5,
    color: '#FFFFFF',
  },
  translation: {
    fontFamily: 'DM Sans Medium',
    fontSize: 18,
    lineHeight: 25,
    color: colors.primaryMid,
  },
  learnedBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s1,
    marginTop: spacing.s2,
    paddingHorizontal: spacing.s3,
    paddingVertical: 6,
    borderRadius: radio.full,
    backgroundColor: colors.mint,
  },
  learnedBadgeText: { fontFamily: 'DM Sans Bold', fontSize: 13, color: colors.mintText },

  tabs: {
    flexDirection: 'row',
    padding: spacing.s1,
    marginBottom: spacing.s4,
    borderRadius: radio.full,
    backgroundColor: colors.primaryMid,
  },
  tabBtn: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radio.full,
  },
  tabBtnActive: { backgroundColor: colors.surface },
  tabText: { fontFamily: 'DM Sans SemiBold', fontSize: 15, color: colors.primaryDark },
  tabTextActive: { color: colors.text },

  exampleCard: {
    padding: spacing.s4,
    borderRadius: radio.md,
    backgroundColor: colors.surface,
  },
  exampleEn: {
    fontFamily: 'DM Sans Medium',
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
  },
  emptyText: { fontFamily: 'DM Sans', fontSize: 15, color: colors.muted },

  bottomPad: { marginTop: spacing.s6, gap: spacing.s3 },
  learnedHint: {
    fontFamily: 'DM Sans',
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
    textAlign: 'center',
  },
});
