import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import Vox from '@/src/components/brand/Vox';
import Button from '@/src/components/ui/Button';
import { useAuth } from '@/src/contexts/AuthContext';
import { colors } from '@/src/theme/colors';
import { spacing } from '@/src/theme/spacing';
import { fonts } from '@/src/theme/typography';

/** Aparece uma vez, para quem já usava o app antes de existir login. */
export default function LinkWordsScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { linkLegacyWords, startFresh } = useAuth();
  const [isLinking, setIsLinking] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const link = async () => {
    setIsLinking(true);
    setHasFailed(false);

    try {
      await linkLegacyWords();
    } catch {
      setHasFailed(true);
    } finally {
      setIsLinking(false);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.s6 },
      ]}
    >
      <Vox mood="read" size={150} animated />
      <Text style={styles.title}>{t('auth.linkWords.title')}</Text>
      <Text style={styles.text}>{t('auth.linkWords.message')}</Text>

      {hasFailed ? (
        <Text style={styles.error} accessibilityRole="alert">
          {t('auth.linkWords.failed')}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Button label={t('auth.linkWords.keep')} onPress={() => void link()} loading={isLinking} />
        <Button
          variant="ghost"
          label={t('auth.linkWords.startFresh')}
          onPress={startFresh}
          disabled={isLinking}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.s5,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  actions: { marginTop: spacing.s6, gap: spacing.s2 },
  title: { marginTop: spacing.s5, fontSize: 32, lineHeight: 38, letterSpacing: -0.5, fontFamily: fonts.display, color: colors.text },
  text: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'DM Sans',
    color: colors.muted,
    marginTop: spacing.s3,
  },
  error: {
    fontSize: 14,
    fontFamily: 'DM Sans',
    color: colors.danger,
    marginTop: spacing.s3,
  },
});
