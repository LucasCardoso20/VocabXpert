import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import SpeakButton from '../../../components/ui/SpeakButton';
import { colors } from '../../../theme/colors';
import { radio } from '../../../theme/radio';
import { spacing } from '../../../theme/spacing';
import { fonts } from '../../../theme/typography';
import { getInterestLabel } from '../../reading/interestLabel';
import type { ReadingSummary } from '../../reading/services/readingService';
import type { ReviewDashboardItem } from '../../review/services/reviewService';

interface WordProps {
  word: ReviewDashboardItem;
  language?: string;
  onPress: () => void;
}

export function WordOfTheDayCard({ word, language, onPress }: WordProps) {
  const { t } = useTranslation();

  return (
    <Pressable
      style={({ pressed }) => [styles.card, styles.wordCard, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={styles.body}>
        <Text style={[styles.eyebrow, { color: colors.sunText }]}>{t('home.wordOfTheDay')}</Text>
        <Text style={styles.word} numberOfLines={2}>
          {word.word}
        </Text>
        <Text style={styles.translation} numberOfLines={2}>
          {word.translation}
        </Text>
      </View>
      <SpeakButton word={word.word} language={language} size={56} background="#FFFFFF" />
    </Pressable>
  );
}

interface ReadingProps {
  reading: ReadingSummary;
  onPress: () => void;
}

export function NextReadingCard({ reading, onPress }: ReadingProps) {
  const { t } = useTranslation();
  const interest = getInterestLabel(reading.interest, t);

  return (
    <Pressable
      style={({ pressed }) => [styles.card, styles.readingCard, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={styles.emojiTile}>
        <Text style={styles.emoji}>{interest.icon}</Text>
      </View>
      <View style={styles.body}>
        <Text style={[styles.eyebrow, { color: colors.mintText }]}>{t('home.nextReading')}</Text>
        <Text style={styles.readingTitle} numberOfLines={2}>
          {reading.title}
        </Text>
      </View>
      <Ionicons name="arrow-forward" size={22} color={colors.mintText} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    padding: spacing.s4,
    borderRadius: radio.lg,
  },
  pressed: { transform: [{ scale: 0.99 }] },
  body: { flex: 1 },
  eyebrow: { fontFamily: 'DM Sans Bold', fontSize: 13 },

  wordCard: { paddingVertical: spacing.s5, backgroundColor: colors.sunLight },
  word: { marginTop: 2, fontFamily: fonts.display, fontSize: 28, lineHeight: 34, color: colors.text },
  translation: { marginTop: 2, fontFamily: 'DM Sans Medium', fontSize: 16, color: colors.sunText },

  readingCard: { backgroundColor: colors.mint },
  emojiTile: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radio.md,
    backgroundColor: '#FFFFFF',
  },
  emoji: { fontSize: 28 },
  readingTitle: {
    marginTop: 2,
    fontFamily: fonts.title,
    fontSize: 18,
    lineHeight: 23,
    color: colors.text,
  },
});
