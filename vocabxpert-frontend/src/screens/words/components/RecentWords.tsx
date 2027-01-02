import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import SpeakButton from '../../../components/ui/SpeakButton';
import { colors } from '../../../theme/colors';
import { radio } from '../../../theme/radio';
import { spacing } from '../../../theme/spacing';
import type { Word } from '../types';

interface Props {
  words: Word[];
  language?: string;
  onPressWord: (wordId: string) => void;
}

export default function RecentWords({ words, language, onPressWord }: Props) {
  return (
    <View style={styles.card}>
      {words.map((word, index) => (
        <Pressable
          key={word.id}
          style={[styles.row, index > 0 && styles.divided]}
          onPress={() => onPressWord(word.id)}
          accessibilityRole="button"
        >
          <View style={styles.texts}>
            <Text style={styles.word} numberOfLines={2}>
              {word.word}
            </Text>
            {word.translation ? (
              <Text style={styles.translation} numberOfLines={1}>
                {word.translation}
              </Text>
            ) : null}
          </View>
          <SpeakButton word={word.word} language={language} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.s4,
    borderRadius: radio.lg,
    backgroundColor: colors.surface,
  },
  row: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    paddingVertical: spacing.s3,
  },
  divided: { borderTopWidth: 1, borderTopColor: colors.border },
  texts: { flex: 1 },
  word: { fontFamily: 'DM Sans Bold', fontSize: 17, lineHeight: 22, color: colors.text },
  translation: { marginTop: 2, fontFamily: 'DM Sans', fontSize: 14, color: colors.muted },
});
