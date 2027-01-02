import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, getTint } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';
import { fonts } from '../../theme/typography';
import Vox from '../brand/Vox';
import Highlight from '../ui/Highlight';

function getPerformanceLabel(percentage: number, t: TFunction) {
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

function Metric({ value, label, tint }: MetricProps) {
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

type MetricProps = { value: string | number; label: string; tint: number };

interface Props {
  /** De 0 a 100. */
  performance: number;
  headline: string;
  message: string;
  /** Números ao lado do desempenho. */
  metrics: MetricProps[];
  /** Botões do rodapé. */
  actions: React.ReactNode;
  children?: React.ReactNode;
}

/** Tela de finalização de um estudo ou de uma leitura. */
export default function ResultsView({
  performance,
  headline,
  message,
  metrics,
  actions,
  children,
}: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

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
          <Highlight size={28}>{headline}</Highlight>
        </View>
        <Text style={styles.subtitle}>{message}</Text>

        <View style={styles.metrics}>
          <Metric value={`${performance}%`} label={t('study.results.performanceLabel')} tint={0} />
          {metrics.map((metric) => (
            <Metric key={metric.label} {...metric} />
          ))}
        </View>

        {children}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.s3 }]}>{actions}</View>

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

  footer: { paddingHorizontal: spacing.s5, paddingTop: spacing.s3 },
  confetti: { ...StyleSheet.absoluteFillObject, overflow: 'hidden', pointerEvents: 'none' },
});
