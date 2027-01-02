import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../../theme/colors';
import { radio } from '../../../theme/radio';
import { getShadow } from '../../../theme/shadows';
import { spacing } from '../../../theme/spacing';

interface Props {
  text: string;
  /** Ausente quando a frase inteira já está escolhida. */
  onSelectSentence?: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Rodapé que aparece enquanto a pessoa escolhe um trecho do texto. */
export default function SelectionBar({ text, onSelectSentence, onConfirm, onCancel }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, getShadow('sh3'), { paddingBottom: insets.bottom + spacing.s4 }]}>
      <Text style={styles.hint}>{t('reading.selection.hint')}</Text>
      <Text style={styles.text} numberOfLines={3}>
        {text}
      </Text>

      <View style={styles.links}>
        <Pressable style={styles.linkButton} onPress={onCancel} accessibilityRole="button">
          <Text style={styles.cancel}>{t('common.cancel')}</Text>
        </Pressable>
        {onSelectSentence ? (
          <Pressable style={styles.linkButton} onPress={onSelectSentence} accessibilityRole="button">
            <Text style={styles.link}>{t('reading.wordMenu.wholeSentence')}</Text>
          </Pressable>
        ) : null}
        <Pressable style={styles.confirm} onPress={onConfirm} accessibilityRole="button">
          <Text style={styles.confirmText}>{t('reading.selection.confirm')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: spacing.s2,
    padding: spacing.s4,
    borderTopLeftRadius: radio.lg,
    borderTopRightRadius: radio.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  hint: { fontFamily: 'DM Sans', fontSize: 13, color: colors.muted },
  text: { fontFamily: 'DM Sans SemiBold', fontSize: 16, lineHeight: 22, color: colors.text },

  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s2,
  },
  linkButton: { minHeight: 44, justifyContent: 'center' },
  link: { fontFamily: 'DM Sans SemiBold', fontSize: 14, color: colors.primary },
  cancel: { fontFamily: 'DM Sans SemiBold', fontSize: 14, color: colors.muted },
  confirm: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.s5,
    borderRadius: radio.full,
    backgroundColor: colors.primary,
  },
  confirmText: { fontFamily: 'DM Sans SemiBold', fontSize: 14, color: '#fff' },
});
