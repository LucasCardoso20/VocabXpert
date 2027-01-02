import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { fonts } from '../../theme/typography';
import Vox, { type VoxMood } from '../brand/Vox';

interface Props {
  mood?: VoxMood;
  title?: string;
  message?: string;
  /** Ocupa a tela toda. Sem isso, entra no meio de outro conteúdo. */
  fill?: boolean;
  /** Botões. */
  children?: React.ReactNode;
}

/** O Vox com um recado: carregando, erro ou nada para mostrar. */
export default function StatusView({
  mood = 'think',
  title,
  message,
  fill = true,
  children,
}: Props) {
  return (
    <View style={[styles.view, fill && styles.fill]} accessibilityLiveRegion="polite">
      <Vox mood={mood} size={fill ? 132 : 104} animated />
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  view: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s2,
    padding: spacing.s6,
  },
  fill: { flex: 1, backgroundColor: colors.background },
  title: { fontFamily: fonts.title, fontSize: 20, color: colors.text, textAlign: 'center' },
  message: {
    maxWidth: 320,
    fontFamily: 'DM Sans',
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    textAlign: 'center',
  },
  actions: { alignSelf: 'stretch', marginTop: spacing.s3, gap: spacing.s2 },
});
