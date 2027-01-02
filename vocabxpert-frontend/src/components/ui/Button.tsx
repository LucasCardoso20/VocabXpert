import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';

/** "sun" é a ação principal sobre o azul; "soft" e "ghost" são secundárias. */
type Variant = 'primary' | 'sun' | 'soft' | 'ghost';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const variants: Record<Variant, { background: string; pressed: string; text: string }> = {
  primary: { background: colors.primary, pressed: colors.primaryDark, text: '#FFFFFF' },
  sun: { background: colors.sun, pressed: '#F5B21E', text: colors.ink },
  soft: { background: colors.primaryMid, pressed: '#B9D0FF', text: colors.primaryDark },
  ghost: { background: 'transparent', pressed: colors.primaryLight, text: colors.primary },
};

export default function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
}: Props) {
  const look = variants[variant];

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? look.pressed : look.background },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={look.text} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={20} color={look.text} /> : null}
          <Text style={[styles.label, { color: look.text }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s2,
    paddingHorizontal: spacing.s5,
    paddingVertical: spacing.s3,
    borderRadius: radio.full,
  },
  pressed: { transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.45 },
  label: { flexShrink: 1, fontFamily: 'DM Sans Bold', fontSize: 16, textAlign: 'center' },
});
