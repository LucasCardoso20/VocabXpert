import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { getWeekday } from '../../../i18n/weekday';
import { colors } from '../../../theme/colors';
import { radio } from '../../../theme/radio';
import { spacing } from '../../../theme/spacing';
import { fonts } from '../../../theme/typography';
import type { ProgressActivityItem } from '../../progress/services/progressService';

interface Props {
  streak: number;
  week: ProgressActivityItem[];
  onPress: () => void;
}

/** Sequência de dias e a semana. Abre o progresso. */
export default function WeekCard({ streak, week, onPress }: Props) {
  const { t } = useTranslation();

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityHint={t('home.week.progress')}
    >
      <View style={styles.top}>
        <Ionicons name="flame" size={24} color="#F97316" />
        <Text style={styles.title} numberOfLines={1}>
          {streak > 0 ? t('progressScreen.streak.label', { count: streak }) : t('home.week.start')}
        </Text>
        <Ionicons name="arrow-forward" size={20} color={colors.muted} />
      </View>

      <View style={styles.days}>
        {week.map(({ date, reviews }, index) => {
          const isToday = index === week.length - 1;
          const studied = reviews > 0;

          return (
            <View key={date} style={styles.day}>
              <View
                style={[styles.dot, isToday && styles.dotToday, studied && styles.dotStudied]}
              >
                {studied ? <Ionicons name="checkmark" size={18} color={colors.ink} /> : null}
              </View>
              <Text style={[styles.label, isToday && styles.labelToday]}>{getWeekday(date)}</Text>
            </View>
          );
        })}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.s4,
    padding: spacing.s4,
    borderRadius: radio.lg,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.85 },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.s2 },
  title: { flex: 1, fontFamily: fonts.title, fontSize: 18, color: colors.text },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 6 },
  dot: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radio.full,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    backgroundColor: colors.primaryLight,
  },
  dotToday: { borderColor: colors.primary, backgroundColor: colors.surface },
  dotStudied: { borderColor: colors.sun, backgroundColor: colors.sun },
  label: { fontFamily: 'DM Sans Medium', fontSize: 12, color: colors.muted },
  labelToday: { fontFamily: 'DM Sans Bold', color: colors.primary },
});
