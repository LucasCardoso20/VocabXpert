import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ResultsView from '@/src/components/results/ResultsView';
import Button from '@/src/components/ui/Button';
import StatusView from '@/src/components/ui/StatusView';
import { colors } from '@/src/theme/colors';
import { radio } from '@/src/theme/radio';
import { spacing } from '@/src/theme/spacing';
import { fonts } from '@/src/theme/typography';
import {
  getStudyAverageScore,
  getStudySessionStats,
  StudySessionStats,
} from '@/src/screens/study/services/studyStatsService';
import { useTranslation } from 'react-i18next';

function getSessionDuration(
  startedAt: string,
  finishedAt: string | null
) {
  const start = new Date(startedAt).getTime();
  const end = new Date(finishedAt ?? new Date().toISOString()).getTime();

  const seconds = Math.max(0, Math.floor((end - start) / 1000));

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes === 0) {
    return `${remainingSeconds}s`;
  }

  return `${minutes}min ${remainingSeconds}s`;
}

function DetailRow({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export default function StudyResultsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [showDetails, setShowDetails] = useState(false);
  const params = useLocalSearchParams<{
    sessionId?: string | string[];
    listId?: string;
  }>();
  const { listId } = params;

  const sessionId = Array.isArray(params.sessionId)
    ? params.sessionId[0]
    : params.sessionId;

  const [stats, setStats] = useState<StudySessionStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      if (!sessionId) {
        setLoading(false);
        return;
      }

      try {
        const data = await getStudySessionStats(sessionId);
        setStats(data);
      } catch (error) {
        console.error('[StudyResultsScreen] stats error:', error);
      } finally {
        setLoading(false);
      }
    };

    void loadStats();
  }, [sessionId]);

  const performance = useMemo(() => {
    if (!stats) {
      return 0;
    }

    return Math.round(getStudyAverageScore(stats) * 100);
  }, [stats]);

  const goHome = () => router.dismissTo('/');

  if (loading) return <StatusView mood="wave" message={t('study.results.preparing')} />;

  if (!stats) {
    return (
      <StatusView
        title={t('study.results.unavailableTitle')}
        message={t('study.results.unavailableText')}
      >
        <Button label={t('study.results.backToHome')} onPress={goHome} />
      </StatusView>
    );
  }

  const exerciseName = (type: string) => t(`studyConfig.exerciseFormatSection.option.${type}`);

  return (
    <ResultsView
      performance={performance}
      headline={t('study.results.sessionCompleted')}
      message={t('study.results.goodbye')}
      metrics={[
        { value: stats.known, label: t('study.results.metrics.known'), tint: 2 },
        { value: stats.unknown, label: t('study.results.metrics.review'), tint: 3 },
      ]}
      actions={
        <>
          <Button label={t('study.results.finish')} onPress={goHome} />
          <Button
            variant="ghost"
            label={t(listId ? 'studyList.backToList' : 'study.results.studyAgain')}
            onPress={() =>
              listId
                ? router.dismissTo({ pathname: '/lists/[listId]', params: { listId } })
                : router.replace('/study')
            }
          />
        </>
      }
    >
      <Pressable
        style={styles.detailsToggle}
        onPress={() => setShowDetails((open) => !open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: showDetails }}
      >
        <Text style={styles.detailsToggleText}>{t('study.results.details')}</Text>
        <Ionicons
          name={showDetails ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.primary}
        />
      </Pressable>

      {showDetails ? (
        <View style={styles.details}>
          <DetailRow
            label={t('study.results.metrics.duration')}
            value={getSessionDuration(stats.startedAt, stats.finishedAt)}
          />
          <DetailRow label={t('study.results.metrics.answered')} value={stats.answered} />
          <DetailRow label={t('study.results.correct')} value={stats.correct} />
          <DetailRow label={t('study.results.partial')} value={stats.partial} />
          <DetailRow label={t('study.results.incorrect')} value={stats.incorrect} />
          <DetailRow label={t('study.results.skipped')} value={stats.skipped} />

          {Object.keys(stats.exerciseTypes).length > 0 ? (
            <Text style={styles.detailsTitle}>{t('study.results.exercisesPracticed')}</Text>
          ) : null}
          {Object.entries(stats.exerciseTypes).map(([type, count]) => (
            <DetailRow
              key={type}
              label={exerciseName(type)}
              value={t('study.results.timesCount', { count })}
            />
          ))}

          {Object.keys(stats.skippedExerciseTypes).length > 0 ? (
            <Text style={styles.detailsTitle}>{t('study.results.exercisesSkipped')}</Text>
          ) : null}
          {Object.entries(stats.skippedExerciseTypes).map(([type, count]) => (
            <DetailRow
              key={type}
              label={exerciseName(type)}
              value={t('study.results.timesCount', { count })}
            />
          ))}

          <Button
            variant="soft"
            label={t('study.results.viewReviews')}
            onPress={() => router.replace('/reviews')}
            style={styles.reviews}
          />
        </View>
      ) : null}
    </ResultsView>
  );
}

const styles = StyleSheet.create({
  detailsToggle: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s1,
    marginTop: spacing.s3,
    paddingHorizontal: spacing.s4,
  },
  detailsToggleText: { fontFamily: 'DM Sans Bold', fontSize: 15, color: colors.primary },
  details: {
    alignSelf: 'stretch',
    padding: spacing.s5,
    borderRadius: radio.lg,
    backgroundColor: colors.surface,
  },
  detailsTitle: {
    marginTop: spacing.s4,
    marginBottom: spacing.s1,
    fontFamily: fonts.title,
    fontSize: 17,
    color: colors.text,
  },
  detailRow: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s3,
  },
  detailLabel: { flex: 1, fontFamily: 'DM Sans', fontSize: 15, color: colors.muted },
  detailValue: { fontFamily: 'DM Sans Bold', fontSize: 15, color: colors.text },
  reviews: { marginTop: spacing.s4 },
});
