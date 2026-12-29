import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import ModalCard from './ModalCard';

export type ActionMenuItem = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  destructive?: boolean;
};

interface Props {
  visible: boolean;
  title: string;
  items: ActionMenuItem[];
  onClose: () => void;
}

export default function ActionMenu({ visible, title, items, onClose }: Props) {
  return (
    <ModalCard visible={visible} title={title} onClose={onClose}>
      {items.map((item) => {
        const color = item.destructive ? colors.danger : colors.text;
        return (
          <Pressable
            key={item.label}
            style={styles.item}
            onPress={item.onPress}
            accessibilityRole="button"
          >
            <Ionicons name={item.icon} size={20} color={color} />
            <Text style={[styles.label, { color }]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </ModalCard>
  );
}

const styles = StyleSheet.create({
  item: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
  },
  label: { fontFamily: 'DM Sans Medium', fontSize: 15 },
});
