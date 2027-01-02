import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Button from '@/src/components/ui/Button';
import Chip from '@/src/components/ui/Chip';
import StatusView from '@/src/components/ui/StatusView';
import { getDateLocale } from '@/src/i18n/i18n';
import { getListName } from '@/src/i18n/listName';

import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { radio } from '../../theme/radio';
import { fonts } from '../../theme/typography';
import { useStartStudy } from '../study/useStartStudy';

import { fetchStudyLists, type StudyList } from '../study/services/studyService';

import {
  fetchReviewDashboard,
  type ReviewDashboard,
  type ReviewDashboardItem,
  type ReviewStatus,
} from './services/reviewService';
import { useProfile } from '@/src/contexts/ProfileContext';

const statusConfig: Record<
  ReviewStatus,
  {
    labelKey: string;
    summaryKey: string;
    icon: React.ComponentProps<typeof Ionicons>['name'];
    backgroundColor: string;
    textColor: string;
  }
> = {
  DUE: {
    labelKey: 'reviewScreen.status.due',
    summaryKey: 'reviewScreen.summary.due',
    icon: 'alarm-outline',
    backgroundColor: colors.coral,
    textColor: colors.coralText,
  },
  NEW: {
    labelKey: 'reviewScreen.status.new',
    summaryKey: 'reviewScreen.summary.new',
    icon: 'sparkles-outline',
    backgroundColor: colors.primaryMid,
    textColor: colors.primaryDark,
  },
  LEARNING: {
    labelKey: 'reviewScreen.status.learning',
    summaryKey: 'reviewScreen.summary.learning',
    icon: 'school-outline',
    backgroundColor: colors.sunLight,
    textColor: colors.sunText,
  },
  SCHEDULED: {
    labelKey: 'reviewScreen.status.scheduled',
    summaryKey: 'reviewScreen.summary.scheduled',
    icon: 'calendar-outline',
    backgroundColor: colors.mint,
    textColor: colors.mintText,
  },
};

function formatReviewDate(
  t: (key: string, options?: Record<string, unknown>) => string,
  dateValue: string | null
) {
  if (!dateValue) {
    return t('reviewScreen.date.never');
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return t('reviewScreen.date.invalid');
  }

  return date.toLocaleDateString(getDateLocale(), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function SummaryTile({ status, value }: { status: ReviewStatus; value: number }) {
  const { t } = useTranslation();
  const config = statusConfig[status];

  return (
    <View style={[styles.summaryTile, { backgroundColor: config.backgroundColor }]}>
      <Text style={[styles.summaryValue, { color: config.textColor }]}>{value}</Text>
      <Text style={[styles.summaryLabel, { color: config.textColor }]}>
        {t(config.summaryKey)}
      </Text>
    </View>
  );
}

function VocabReviewItem({
  item,
  onPress,
}: {
  item: ReviewDashboardItem;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const config = statusConfig[item.status];

  return (
    <Pressable style={styles.vocabCard} onPress={onPress} accessibilityRole="button">
      <View style={styles.vocabTopRow}>
        <View style={styles.vocabTexts}>
          <Text style={styles.word}>{item.word}</Text>

          {!!item.translation && (
            <Text style={styles.translation}>{item.translation}</Text>
          )}
        </View>

        <View
          style={[
            styles.statusBadge,
            { backgroundColor: config.backgroundColor },
          ]}
        >
          <Ionicons name={config.icon} size={13} color={config.textColor} />

          <Text style={[styles.statusText, { color: config.textColor }]}>
            {t(config.labelKey)}
          </Text>
        </View>
      </View>

      <Text style={styles.nextReviewText}>
        {item.status === 'NEW'
          ? t('reviewScreen.item.notStudiedYet')
          : t('reviewScreen.item.nextReview', { date: formatReviewDate(t, item.nextDueAt) })}
      </Text>

      {item.status === 'NEW' ? null : (
        <Text style={styles.detailText}>
          {t('reviewScreen.item.repetitionsLabel')}: {item.repetitions} ·{' '}
          {t('reviewScreen.item.streakLabel')}: {item.streak} ·{' '}
          {t('reviewScreen.item.intervalLabel')}:{' '}
          {t('reviewScreen.item.intervalValue', { count: item.interval })}
        </Text>
      )}
    </Pressable>
  );
}

export default function VocabReviewScreen() {
  const router = useRouter();
  const { start, starting } = useStartStudy();
  const { t } = useTranslation();
  const { activeLanguage, isLoadingProfile } = useProfile();
  const [lists, setLists] = useState<StudyList[]>([]);
  const [selectedListId, setSelectedListId] = useState('');
  const [dashboard, setDashboard] = useState<ReviewDashboard | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasItemsToStudy = useMemo(() => {
    if (!dashboard) {
      return false;
    }

    return dashboard.summary.dueNow + dashboard.summary.newVocabs > 0;
  }, [dashboard]);

  /** Só o carregamento mais recente pode mudar a tela. */
  const latestLoadRef = useRef(0);

  /**
   * Sem listId, busca as listas do idioma ativo e abre a lista padrão.
   *
   * A lista chega por parâmetro, e não pelo estado: se esta função dependesse
   * de selectedListId, o efeito abaixo rodaria de novo a cada carregamento.
   */
  const loadScreen = useCallback(
    async (listId: string, isRefresh = false) => {
      const loadId = ++latestLoadRef.current;
      const isLatest = () => loadId === latestLoadRef.current;

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        let listIdToLoad = listId;

        if (!listIdToLoad) {
          setDashboard(null);
          setLists([]);
          setSelectedListId('');

          const studyLists = await fetchStudyLists();

          if (!isLatest()) return;

          const defaultList =
            studyLists.find((list) => list.isDefault) ?? studyLists[0];

          listIdToLoad = defaultList?.id ?? '';

          setLists(studyLists);
          setSelectedListId(listIdToLoad);
        }

        if (listIdToLoad) {
          const data = await fetchReviewDashboard(listIdToLoad);

          if (!isLatest()) return;

          setDashboard(data);
        }
      } catch (err: any) {
        if (!isLatest()) return;

        console.error(
          '[VocabReviewScreen] load error:',
          err?.response?.data ?? err?.message ?? err
        );

        setError(t('reviewScreen.errors.loadFailed'));
      } finally {
        if (isLatest()) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [t]
  );

  useEffect(() => {
    if (isLoadingProfile || !activeLanguage?.id) {
      return;
    }

    /**
     * Ao trocar o idioma, a lista selecionada pertence ao idioma anterior.
     * Por isso a tela recomeça pela lista padrão do idioma recém-ativado.
     */
    void loadScreen('');
  }, [activeLanguage?.id, isLoadingProfile, loadScreen]);

  const selectedListIdRef = useRef(selectedListId);
  selectedListIdRef.current = selectedListId;

  // A aba continua montada: ao voltar, tira da tela o que foi aprendido, apagado ou estudado.
  useFocusEffect(
    useCallback(() => {
      if (selectedListIdRef.current) void loadScreen(selectedListIdRef.current, true);
    }, [loadScreen])
  );

  const selectList = useCallback(
    async (listId: string) => {
      const loadId = ++latestLoadRef.current;
      const isLatest = () => loadId === latestLoadRef.current;

      try {
        setSelectedListId(listId);
        setError(null);
        setRefreshing(true);

        const data = await fetchReviewDashboard(listId);

        if (!isLatest()) return;

        setDashboard(data);
      } catch (err: any) {
        if (!isLatest()) return;

        console.error(
          '[VocabReviewScreen] list change error:',
          err?.response?.data ?? err?.message ?? err
        );

        setError(t('reviewScreen.errors.listChangeFailed'));
      } finally {
        if (isLatest()) {
          setRefreshing(false);
        }
      }
    },
    [t]
  );

  const startDueReview = async () => {
    const started = await start({
      listId: selectedListId,
      scope: 'DUE',
      limit: 10,
      direction: 'WORD_TO_TRANSLATION',
      exerciseType: 'RANDOM',
    });
    if (!started) void loadScreen(selectedListId, true);
  };

  if (loading) return <StatusView mood="wave" message={t('reviewScreen.loading')} />;

  if (error && !dashboard) {
    return (
      <StatusView message={error}>
        <Button
          label={t('reviewScreen.retry')}
          onPress={() => void loadScreen(selectedListId)}
        />
      </StatusView>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => loadScreen(selectedListId, true)}
          tintColor={colors.primary}
        />
      }
    >
      <View>
        <Text style={styles.title} accessibilityRole="header">
          {t('reviewScreen.title')}
        </Text>
        <Text style={styles.subtitle}>{t('reviewScreen.subtitle')}</Text>
      </View>

      {lists.length === 0 ? (
        <Text style={styles.subtitle}>{t('reviewScreen.lists.empty')}</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsRow}
          contentContainerStyle={styles.chips}
        >
          {lists.map((list) => (
            <Chip
              key={list.id}
              label={getListName(list)}
              selected={list.id === selectedListId}
              onPress={() => void selectList(list.id)}
              disabled={refreshing}
            />
          ))}
        </ScrollView>
      )}

      {!!dashboard && (
        <>
          <View style={styles.summary}>
            <SummaryTile status="DUE" value={dashboard.summary.dueNow} />
            <SummaryTile status="NEW" value={dashboard.summary.newVocabs} />
            <SummaryTile status="LEARNING" value={dashboard.summary.learning} />
            <SummaryTile status="SCHEDULED" value={dashboard.summary.scheduled} />
          </View>

          {hasItemsToStudy ? (
            <Button
              label={t('reviewScreen.buttons.reviewPendingAndNew')}
              onPress={() => void startDueReview()}
              loading={starting}
            />
          ) : (
            <StatusView fill={false} mood="rest" title={t('reviewScreen.allDone')} />
          )}

          <View style={styles.listHeader}>
            <Text style={styles.sectionTitle}>{t('reviewScreen.wordsList.title')}</Text>

            <Text style={styles.listCount}>
              {t('reviewScreen.wordsList.count', {
                count: dashboard.summary.totalVocabs,
              })}
            </Text>
          </View>

          {dashboard.items.length === 0 ? (
            <Text style={styles.subtitle}>{t('reviewScreen.wordsList.empty')}</Text>
          ) : (
            <View style={styles.vocabsList}>
              {dashboard.items.map((item) => (
                <VocabReviewItem
                  key={item.id}
                  item={item}
                  onPress={() =>
                    router.push({ pathname: '/vocab/[vocabId]', params: { vocabId: item.id } })
                  }
                />
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    gap: spacing.s4,
    padding: spacing.s5,
    paddingTop: spacing.s2,
    paddingBottom: spacing.s8 * 2,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.s1,
    fontFamily: 'DM Sans',
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },

  chipsRow: { flexGrow: 0, marginHorizontal: -spacing.s5 },
  chips: { gap: spacing.s2, paddingHorizontal: spacing.s5 },

  summary: { flexDirection: 'row', gap: spacing.s2 },
  summaryTile: {
    flex: 1,
    minHeight: 88,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.s1,
    borderRadius: radio.md,
  },
  summaryValue: { fontFamily: fonts.display, fontSize: 28, lineHeight: 34 },
  summaryLabel: { fontFamily: 'DM Sans SemiBold', fontSize: 12, textAlign: 'center' },

  listHeader: {
    marginTop: spacing.s2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { fontFamily: fonts.title, fontSize: 20, color: colors.text },
  listCount: { fontFamily: 'DM Sans Medium', fontSize: 14, color: colors.muted },

  vocabsList: { gap: spacing.s2 },
  vocabCard: { padding: spacing.s4, borderRadius: radio.md, backgroundColor: colors.surface },
  vocabTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.s2,
  },
  vocabTexts: { flex: 1 },
  word: { fontFamily: 'DM Sans Bold', fontSize: 17, color: colors.text },
  translation: { marginTop: 2, fontFamily: 'DM Sans', fontSize: 14, color: colors.muted },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radio.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: { fontFamily: 'DM Sans Bold', fontSize: 12 },
  nextReviewText: {
    marginTop: spacing.s3,
    fontFamily: 'DM Sans Medium',
    fontSize: 13,
    color: colors.text,
  },
  detailText: { marginTop: 2, fontFamily: 'DM Sans', fontSize: 12.5, color: colors.muted },
});
