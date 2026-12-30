import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { useIsServerWaking } from '@/src/api/serverWake';
import { colors } from '@/src/theme/colors';
import { spacing } from '@/src/theme/spacing';

/** Aviso sobre a tela atual enquanto o servidor da hospedagem grátis acorda. */
export default function ServerWakeNotice() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isWaking = useIsServerWaking();

  if (!isWaking) return null;

  return (
    <View
      style={[styles.position, { bottom: insets.bottom + 88 }]}
      pointerEvents="none"
      accessibilityLiveRegion="polite"
    >
      <View style={styles.notice}>
        <ActivityIndicator color={colors.surface} />
        <View style={styles.texts}>
          <Text style={styles.title}>{t('serverWake.title')}</Text>
          <Text style={styles.message}>{t('serverWake.message')}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  position: {
    position: 'absolute',
    left: spacing.s4,
    right: spacing.s4,
    alignItems: 'center',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    maxWidth: 440,
    paddingVertical: spacing.s3,
    paddingHorizontal: spacing.s4,
    borderRadius: 14,
    backgroundColor: colors.text,
  },
  texts: { flexShrink: 1 },
  title: { fontSize: 15, fontFamily: 'DM Sans Bold', color: colors.surface },
  message: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'DM Sans',
    color: colors.border,
  },
});
