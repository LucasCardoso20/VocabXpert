import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { colors } from '../../../theme/colors';
import { radio } from '../../../theme/radio';
import { spacing } from '../../../theme/spacing';
import { fonts } from '../../../theme/typography';
import { getInterestLabel } from '../../reading/interestLabel';
import type { GoalPlan } from '../services/goalService';

/** O que muda no app por causa da conversa. */
export default function PlanCard({ plan }: { plan: GoalPlan }) {
  const { t } = useTranslation();
  const topics = plan.topics.map((topic) => getInterestLabel(topic, t).name).join(', ');

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>{t('goalChat.plan.title')}</Text>
      <Text style={styles.goal}>{plan.summary}</Text>

      {topics ? (
        <Row icon="book-outline" label={t('goalChat.plan.topics')} text={topics} />
      ) : null}
      <Row
        icon="chatbubble-ellipses-outline"
        label={t('goalChat.plan.words')}
        text={t('goalChat.plan.wordsText')}
      />
      <Row
        icon="barbell-outline"
        label={t('goalChat.plan.exercises')}
        text={t(`goalChat.plan.focus.${plan.focus}`)}
      />
    </View>
  );
}

function Row({
  icon,
  label,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  text: string;
}) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={colors.sunText} />
      <View style={styles.rowTexts}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.text}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.s3,
    padding: spacing.s5,
    borderRadius: radio.lg,
    backgroundColor: colors.sunLight,
  },
  eyebrow: { fontFamily: 'DM Sans Bold', fontSize: 14, color: colors.sunText },
  goal: { fontFamily: fonts.title, fontSize: 22, lineHeight: 28, color: colors.text },
  row: { flexDirection: 'row', gap: spacing.s3 },
  rowTexts: { flex: 1 },
  label: { fontFamily: 'DM Sans Bold', fontSize: 15, color: colors.text },
  text: { fontFamily: 'DM Sans', fontSize: 15, lineHeight: 21, color: colors.text },
});
