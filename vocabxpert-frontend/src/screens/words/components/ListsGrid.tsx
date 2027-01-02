import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { colors, getTint } from '../../../theme/colors';
import { radio } from '../../../theme/radio';
import { spacing } from '../../../theme/spacing';
import { fonts } from '../../../theme/typography';
import type { WordList } from '../types';

interface Props {
  lists: WordList[];
  onPressList: (listId: string) => void;
  onAddList: () => void;
}

export default function ListsGrid({ lists, onPressList, onAddList }: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.grid}>
      {lists.map((list, index) => {
        const tint = getTint(index);

        return (
          <Pressable
            key={list.id}
            style={({ pressed }) => [
              styles.card,
              { backgroundColor: tint.background },
              pressed && styles.pressed,
            ]}
            onPress={() => onPressList(list.id)}
            accessibilityRole="button"
          >
            <Text style={[styles.count, { color: tint.text }]}>{list.count}</Text>
            <View style={styles.cardBottom}>
              <Text style={styles.title} numberOfLines={2}>
                {list.title}
              </Text>
              <Text style={[styles.meta, { color: tint.text }]}>
                {list.learned > 0
                  ? t('words.lists.learned', { count: list.learned })
                  : t('words.lists.unit', { count: list.count })}
              </Text>
              {list.learned > 0 ? (
                <View style={styles.track}>
                  <View
                    style={[
                      styles.fill,
                      {
                        width: `${(list.learned / list.count) * 100}%`,
                        backgroundColor: tint.text,
                      },
                    ]}
                  />
                </View>
              ) : null}
            </View>
          </Pressable>
        );
      })}

      <Pressable
        style={({ pressed }) => [styles.card, styles.newCard, pressed && styles.pressed]}
        onPress={onAddList}
        accessibilityRole="button"
      >
        <Ionicons name="add" size={28} color={colors.primary} />
        <Text style={styles.newText}>{t('words.lists.new')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.s3,
  },
  card: {
    width: '48.2%',
    minHeight: 148,
    justifyContent: 'space-between',
    padding: spacing.s4,
    borderRadius: radio.lg,
  },
  pressed: { transform: [{ scale: 0.98 }] },
  count: { fontFamily: fonts.display, fontSize: 38, lineHeight: 44 },
  cardBottom: { gap: 2 },
  title: { fontFamily: 'DM Sans Bold', fontSize: 16, lineHeight: 20, color: colors.text },
  meta: { fontFamily: 'DM Sans Medium', fontSize: 13 },
  track: {
    height: 6,
    marginTop: 6,
    borderRadius: radio.full,
    backgroundColor: 'rgba(255,255,255,0.7)',
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radio.full },
  newCard: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s1,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#A9C2F7',
  },
  newText: { fontFamily: 'DM Sans Bold', fontSize: 15, color: colors.primary },
});
