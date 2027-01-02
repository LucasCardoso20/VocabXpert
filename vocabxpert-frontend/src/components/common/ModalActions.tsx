import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';

interface Props {
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  disabled?: boolean;
  destructive?: boolean;
  error?: string | null;
}

/** Rodapé de modal: erro opcional, "Cancelar" e o botão principal. */
export default function ModalActions({
  confirmLabel,
  onConfirm,
  onCancel,
  loading = false,
  disabled = false,
  destructive = false,
  error,
}: Props) {
  const { t } = useTranslation();

  return (
    <>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.row}>
        <Pressable
          style={[styles.button, styles.cancel]}
          onPress={onCancel}
          disabled={loading}
          accessibilityRole="button"
        >
          <Text style={[styles.label, { color: colors.text }]}>{t('common.cancel')}</Text>
        </Pressable>

        <Pressable
          style={[
            styles.button,
            { backgroundColor: destructive ? colors.danger : colors.primary },
            disabled && styles.disabled,
          ]}
          onPress={onConfirm}
          disabled={loading || disabled}
          accessibilityRole="button"
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.label, { color: '#fff' }]}>{confirmLabel}</Text>
          )}
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  error: {
    marginTop: spacing.s3,
    color: colors.danger,
    fontFamily: 'DM Sans Medium',
    fontSize: 14,
  },
  row: { flexDirection: 'row', gap: spacing.s2, marginTop: spacing.s4 },
  button: {
    flex: 1,
    height: 44,
    borderRadius: radio.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancel: { backgroundColor: colors.primaryLight },
  disabled: { opacity: 0.5 },
  label: { fontFamily: 'DM Sans SemiBold', fontSize: 14 },
});
