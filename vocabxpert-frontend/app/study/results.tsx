import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Vox from '@/src/components/brand/Vox';
import Button from '@/src/components/ui/Button';
import Highlight from '@/src/components/ui/Highlight';
import StatusView from '@/src/components/ui/StatusView';
import { colors, getTint } from '@/src/theme/colors';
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

function getPerformanceLabel(percentage: number, t: any) {
  if (percentage >= 90) return t('study.results.performance.excellent');
  if (percentage >= 75) return t('study.results.performance.veryGood');
  if (percentage >= 55) return t('study.results.performance.goodProgress');
  return t('study.results.performance.keepPracticing');
}

const CONFETTI_COLORS = [colors.sun, '#FF8A65', '#7CE0B0', '#8FB2FF', '#C9BBFF'];
const CONFETTI = Array.from({ length: 22 }, (_, index) => ({
  left: `${(index * 37) % 100}%` as const,
  color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
  delay: (index * 83) % 500,
  size: 8 + (index % 3) * 3,
}));

/** Uma chuva curta de confete. Não aparece para quem reduz o movimento no aparelho. */
function Confetti() {
  const { height } = useWindowDimensions();
  const [fall] = useState(() => new Animated.Value(0));
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let active = true;

    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!active || reduce) return;

      setVisible(true);
      Animated.timing(fall, {
        toValue: 1,
        duration: 2600,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(() => active && setVisible(false));
    });

    return () => {
      active = false;
      fall.stopAnimation();
    };
  }, [fall]);

  if (!visible) return null;

  return (
    <View style={styles.confetti} accessible={false}>
      {CONFETTI.map(({ left, color, delay, size }, index) => {
        const begin = delay / 2600;

        return (
          <Animated.View
            key={left}
            style={{
              position: 'absolute',
              top: -20,
              left,
              width: size,
              height: size * 1.6,
              borderRadius: 3,
              backgroundColor: color,
              transform: [
                {
                  translateY: fall.interpolate({
                    inputRange: [0, begin, 1],
                    outputRange: [0, 0, height + 40],
                  }),
                },
                {
                  rotate: fall.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', index % 2 ? '540deg' : '-540deg'],
                  }),
                },
              ],
            }}
          />
        );
      })}
    </View>
  );
}

function Metric({ value, label, tint }: { value: string | number; label: string; tint: number }) {
  const { background, text } = getTint(tint);

  return (
    <View style={[styles.metric, { backgroundColor: background }]}>
      <Text style={[styles.metricValue, { color: text }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={[styles.metricLabel, { color: text }]}>{label}</Text>
    </View>
  );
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
  const insets = useSafeAreaInsets();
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
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.s6 }]}
        showsVerticalScrollIndicator={false}
      >
        <Vox mood="celebrate" size={196} animated />

        <Text style={styles.title} accessibilityRole="header">
          {getPerformanceLabel(performance, t)}
        </Text>
        <View style={styles.highlight}>
          <Highlight size={28}>{t('study.results.sessionCompleted')}</Highlight>
        </View>
        <Text style={styles.subtitle}>{t('study.results.goodbye')}</Text>

        <View style={styles.metrics}>
          <Metric value={`${performance}%`} label={t('study.results.performanceLabel')} tint={0} />
          <Metric value={stats.known} label={t('study.results.metrics.known')} tint={2} />
          <Metric value={stats.unknown} label={t('study.results.metrics.review')} tint={3} />
        </View>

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
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.s3 }]}>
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
      </View>

      <Confetti />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { alignItems: 'center', padding: spacing.s5 },
  title: {
    marginTop: spacing.s3,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -0.5,
    color: colors.text,
    textAlign: 'center',
  },
  highlight: { alignItems: 'center' },
  subtitle: {
    marginTop: spacing.s4,
    fontFamily: 'DM Sans',
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
    textAlign: 'center',
  },

  metrics: { alignSelf: 'stretch', flexDirection: 'row', gap: spacing.s2, marginTop: spacing.s5 },
  metric: {
    flex: 1,
    minHeight: 96,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.s2,
    borderRadius: radio.lg,
  },
  metricValue: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36 },
  metricLabel: { fontFamily: 'DM Sans SemiBold', fontSize: 13, textAlign: 'center' },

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

  footer: { paddingHorizontal: spacing.s5, paddingTop: spacing.s3 },
  confetti: { ...StyleSheet.absoluteFillObject, overflow: 'hidden', pointerEvents: 'none' },
});
