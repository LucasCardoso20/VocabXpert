import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import Vox from '@/src/components/brand/Vox';
import Button from '@/src/components/ui/Button';
import StatusView from '@/src/components/ui/StatusView';
import { useProfile } from '@/src/contexts/ProfileContext';
import { getWeekday } from '@/src/i18n/weekday';
import { colors } from '@/src/theme/colors';
import { radio } from '@/src/theme/radio';
import { spacing } from '@/src/theme/spacing';
import { fonts } from '@/src/theme/typography';
import {
  fetchProgressOverview,
  type ProgressActivityItem,
  type ProgressOverview,
} from './services/progressService';

const BAR_HEIGHT = 110;

function getPerformanceKey(score: number, totalReviews: number) {
  if (totalReviews === 0) return 'empty';
  if (score >= 85) return 'excellent';
  return score >= 60 ? 'good' : 'practicing';
}

export default function ProgressScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { activeLanguage, isLoadingProfile } = useProfile();

  const [data, setData] = useState<ProgressOverview | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);
  const latestLoad = useRef(0);

  const languageId = activeLanguage?.id;

  const load = useCallback(async (isRefresh = false) => {
    const loadId = ++latestLoad.current;

    setRefreshing(isRefresh);
    setFailed(false);
    if (!isRefresh) setData(null);

    try {
      const overview = await fetchProgressOverview();
      if (loadId === latestLoad.current) setData(overview);
    } catch (err: any) {
      if (loadId !== latestLoad.current) return;
      console.error('[ProgressScreen] load error:', err?.response?.data ?? err?.message ?? err);
      setFailed(true);
    } finally {
      if (loadId === latestLoad.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoadingProfile && languageId) void load();
  }, [isLoadingProfile, languageId, load]);

  if (failed) {
    return (
      <StatusView message={t('progressScreen.errors.loadFailed')}>
        <Button label={t('progressScreen.retryButton')} onPress={() => void load()} />
      </StatusView>
    );
  }

  if (!data) return <StatusView mood="wave" message={t('progressScreen.loading')} />;

  const { summary, activity } = data;
  const inStudy = summary.newVocabs + summary.dueNow + summary.learning + summary.scheduled;

  const stages = [
    {
      label: t('progressScreen.words.new'),
      value: summary.newVocabs,
      color: '#8FB2FF',
    },
    { label: t('progressScreen.words.due'), value: summary.dueNow, color: '#FF8A65' },
    { label: t('progressScreen.words.learning'), value: summary.learning, color: colors.sun },
    { label: t('progressScreen.words.scheduled'), value: summary.scheduled, color: colors.primary },
    {
      // O total inclui as aprendidas, que não aparecem nos outros números.
      label: t('progressScreen.words.learned'),
      value: Math.max(0, summary.totalVocabs - inStudy),
      color: '#34C98B',
    },
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.s6 }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void load(true)}
          tintColor={colors.primary}
        />
      }
    >
      <Text style={styles.title} accessibilityRole="header">
        {t('progressScreen.title')}
      </Text>

      <View style={styles.streakCard}>
        <View style={styles.streakTexts}>
          <Text style={styles.streakNumber}>{summary.currentStreak}</Text>
          <Text style={styles.streakLabel}>
            {summary.currentStreak > 0
              ? t('progressScreen.streak.caption', { count: summary.currentStreak })
              : t('home.week.start')}
          </Text>
        </View>
        <Vox mood={summary.currentStreak > 0 ? 'celebrate' : 'wave'} size={132} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('progressScreen.activity.title')}</Text>
        <ActivityChart activity={activity} />
      </View>

      <View style={styles.card}>
        <View style={styles.wordsHeader}>
          <Text style={styles.cardTitle}>{t('progressScreen.words.title')}</Text>
          <Text style={styles.total}>{summary.totalVocabs}</Text>
        </View>

        <View style={styles.bar} accessible={false}>
          {stages.map(({ label, value, color }) =>
            value > 0 ? (
              <View key={label} style={{ flexGrow: value, backgroundColor: color }} />
            ) : null
          )}
        </View>

        {stages.map(({ label, value, color }) => (
          <View key={label} style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: color }]} />
            <Text style={styles.legendLabel}>{label}</Text>
            <Text style={styles.legendValue}>{value}</Text>
          </View>
        ))}

        <Button
          variant="soft"
          label={t('progressScreen.reviewsButton')}
          onPress={() => router.push('/reviews')}
          style={styles.reviewsButton}
        />
      </View>

      <View style={[styles.card, styles.scoreCard]}>
        <ScoreRing score={summary.totalReviews > 0 ? summary.averageScore : null} />
        <View style={styles.scoreTexts}>
          <Text style={styles.cardTitle}>{t('progressScreen.score.title')}</Text>
          <Text style={styles.scoreText}>
            {t(
              `progressScreen.performance.${getPerformanceKey(
                summary.averageScore,
                summary.totalReviews
              )}`
            )}
          </Text>
          <View style={styles.reviewsDone}>
            <Ionicons name="checkmark-done" size={18} color={colors.success} />
            <Text style={styles.scoreText}>
              {t('progressScreen.reviewsDone', { count: summary.totalReviews })}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function ActivityChart({ activity }: { activity: ProgressActivityItem[] }) {
  const { t } = useTranslation();
  const maxReviews = Math.max(...activity.map(({ reviews }) => reviews), 1);

  return (
    <View style={styles.chart}>
      {activity.map(({ date, reviews }, index) => {
        const isToday = index === activity.length - 1;

        return (
          <View
            key={date}
            style={styles.column}
            accessible
            accessibilityLabel={`${getWeekday(date)}: ${t('progressScreen.reviewsDone', {
              count: reviews,
            })}`}
          >
            <Text style={styles.columnValue}>{reviews > 0 ? reviews : ''}</Text>
            <View
              style={[
                styles.columnBar,
                {
                  height: reviews > 0 ? Math.max(28, (reviews / maxReviews) * BAR_HEIGHT) : 10,
                  backgroundColor:
                    reviews === 0 ? colors.primaryLight : isToday ? colors.sun : colors.primary,
                },
              ]}
            />
            <Text style={[styles.columnDay, isToday && styles.columnToday]}>
              {getWeekday(date)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

/** Nota média em volta de um anel; sem nota ainda, o anel fica vazio. */
function ScoreRing({ score }: { score: number | null }) {
  const length = 2 * Math.PI * 40;

  return (
    <View style={styles.ring}>
      <Svg width={96} height={96} viewBox="0 0 96 96" style={StyleSheet.absoluteFill}>
        <Circle cx={48} cy={48} r={40} stroke={colors.primaryLight} strokeWidth={10} fill="none" />
        {score ? (
          <Circle
            cx={48}
            cy={48}
            r={40}
            stroke={colors.primary}
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={`${(score / 100) * length} ${length}`}
            transform="rotate(-90 48 48)"
            fill="none"
          />
        ) : null}
      </Svg>
      <Text style={styles.ringText}>{score === null ? '—' : `${score}%`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { gap: spacing.s3, paddingHorizontal: spacing.s5, paddingTop: spacing.s2 },
  title: {
    marginBottom: spacing.s1,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: colors.text,
  },

  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.s5,
    paddingRight: spacing.s4,
    paddingVertical: spacing.s3,
    borderRadius: radio.xl,
    backgroundColor: colors.primary,
  },
  streakTexts: { flex: 1 },
  streakNumber: { fontFamily: fonts.display, fontSize: 64, lineHeight: 72, color: colors.sun },
  streakLabel: { fontFamily: fonts.title, fontSize: 18, lineHeight: 23, color: '#FFFFFF' },

  card: { padding: spacing.s5, borderRadius: radio.lg, backgroundColor: colors.surface },
  cardTitle: { fontFamily: fonts.title, fontSize: 20, color: colors.text },

  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.s2,
    marginTop: spacing.s4,
  },
  column: { flex: 1, alignItems: 'center' },
  columnValue: { marginBottom: 4, fontFamily: 'DM Sans Bold', fontSize: 13, color: colors.text },
  columnBar: { width: '100%', maxWidth: 34, borderRadius: 12 },
  columnDay: {
    marginTop: spacing.s2,
    fontFamily: 'DM Sans Medium',
    fontSize: 12,
    color: colors.muted,
  },
  columnToday: { fontFamily: 'DM Sans Bold', color: colors.text },

  wordsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  total: { fontFamily: fonts.display, fontSize: 28, color: colors.text },
  bar: {
    height: 18,
    flexDirection: 'row',
    gap: 3,
    marginTop: spacing.s3,
    marginBottom: spacing.s2,
    borderRadius: radio.full,
    backgroundColor: colors.primaryLight,
    overflow: 'hidden',
  },
  legendRow: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  legendDot: { width: 12, height: 12, borderRadius: radio.full },
  legendLabel: { flex: 1, fontFamily: 'DM Sans Medium', fontSize: 15, color: colors.text },
  legendValue: { fontFamily: 'DM Sans Bold', fontSize: 15, color: colors.text },
  reviewsButton: { marginTop: spacing.s3 },

  scoreCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.s4 },
  scoreTexts: { flex: 1, gap: spacing.s1 },
  scoreText: {
    flexShrink: 1,
    fontFamily: 'DM Sans',
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  reviewsDone: { flexDirection: 'row', alignItems: 'center', gap: spacing.s1 },
  ring: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center' },
  ringText: { fontFamily: fonts.display, fontSize: 21, color: colors.text },
});
