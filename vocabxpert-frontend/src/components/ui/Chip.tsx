import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}

/** Opção de uma escolha única. */
export default function Chip({ label, selected, onPress, disabled }: Props) {
  return (
    <Pressable
      style={[styles.chip, selected && styles.selected]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
    >
      <Text style={[styles.label, selected && styles.labelSelected]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    maxWidth: '100%',
    justifyContent: 'center',
    paddingHorizontal: spacing.s4,
    borderRadius: radio.full,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.ink },
  label: { fontFamily: 'DM Sans SemiBold', fontSize: 14, color: colors.text },
  labelSelected: { color: '#FFFFFF' },
});
