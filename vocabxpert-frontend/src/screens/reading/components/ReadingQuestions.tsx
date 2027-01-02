import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { colors } from '../../../theme/colors';
import { radio } from '../../../theme/radio';
import { spacing } from '../../../theme/spacing';
import type { ReadingQuestion } from '../services/readingService';

interface Props {
  questions: ReadingQuestion[];
  /** Chamada a cada correção, com a nota. */
  onChecked: (score: number, total: number) => void;
}

/** Perguntas sobre o texto, corrigidas de uma vez depois que todas têm resposta. */
export default function ReadingQuestions({ questions, onChecked }: Props) {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);

  const allAnswered = questions.every((_, index) => answers[index] !== undefined);
  const score = questions.filter(({ correctIndex }, i) => answers[i] === correctIndex).length;

  const check = () => {
    setChecked(true);
    onChecked(score, questions.length);
  };

  const restart = () => {
    setAnswers({});
    setChecked(false);
  };

  return (
    <View style={styles.section}>
      <View>
        <Text style={styles.title}>{t('reading.questions.title')}</Text>
        <Text style={styles.subtitle}>{t('reading.questions.subtitle')}</Text>
      </View>

      {questions.map(({ question, options, correctIndex }, index) => (
        <View key={index} style={styles.card}>
          <Text style={styles.question}>
            {index + 1}. {question}
          </Text>

          {options.map((option, optionIndex) => {
            const selected = answers[index] === optionIndex;
            const isRight = checked && optionIndex === correctIndex;
            const isWrong = checked && selected && !isRight;

            return (
              <Pressable
                key={optionIndex}
                style={[
                  styles.option,
                  selected && styles.optionSelected,
                  isRight && styles.optionRight,
                  isWrong && styles.optionWrong,
                ]}
                onPress={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))}
                disabled={checked}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected, disabled: checked }}
              >
                <Text style={styles.optionText}>{option}</Text>
                {isRight ? (
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                ) : null}
                {isWrong ? <Ionicons name="close-circle" size={20} color={colors.danger} /> : null}
              </Pressable>
            );
          })}
        </View>
      ))}

      {checked ? (
        <Text style={styles.score} accessibilityLiveRegion="polite">
          {t('reading.questions.score', { score, total: questions.length })}
        </Text>
      ) : null}

      <Pressable
        style={[styles.button, !checked && !allAnswered && styles.buttonDisabled]}
        onPress={checked ? restart : check}
        disabled={!checked && !allAnswered}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>
          {checked ? t('reading.questions.restart') : t('reading.questions.check')}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.s3, marginTop: spacing.s2 },
  title: { fontFamily: 'DM Sans Bold', fontSize: 20, color: colors.text },
  subtitle: {
    marginTop: spacing.s1,
    fontFamily: 'DM Sans',
    fontSize: 13,
    color: colors.muted,
  },

  card: {
    gap: spacing.s2,
    padding: spacing.s4,
    borderRadius: radio.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  question: {
    marginBottom: spacing.s1,
    fontFamily: 'DM Sans SemiBold',
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  option: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    paddingHorizontal: spacing.s3,
    paddingVertical: spacing.s2,
    borderRadius: radio.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  optionRight: { borderColor: colors.success, backgroundColor: colors.successBg },
  optionWrong: { borderColor: colors.danger, backgroundColor: colors.dangerBg },
  optionText: {
    flex: 1,
    fontFamily: 'DM Sans',
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },

  score: {
    fontFamily: 'DM Sans Bold',
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
  },
  button: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radio.full,
    backgroundColor: colors.primary,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { fontFamily: 'DM Sans SemiBold', fontSize: 15, color: '#fff' },
});
