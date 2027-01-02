import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../theme/colors';
import { radio } from '../../theme/radio';
import { spacing } from '../../theme/spacing';
import { fonts } from '../../theme/typography';

interface IconButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  color?: string;
  background?: string;
}

export function IconButton({
  icon,
  label,
  onPress,
  color = colors.text,
  background = colors.surface,
}: IconButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: background },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Ionicons name={icon} size={22} color={color} />
    </Pressable>
  );
}

interface Props {
  title?: string;
  /** Botões à direita. */
  children?: React.ReactNode;
}

/** Topo das telas abertas por cima das abas. Já desconta a barra de status. */
export default function ScreenHeader({ title, children }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + spacing.s2 }]}>
      <IconButton
        icon="arrow-back"
        label={t('common.back')}
        // Aberta por um link ou por uma notificação, a tela pode não ter para onde voltar.
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
      <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    paddingHorizontal: spacing.s4,
    paddingBottom: spacing.s2,
    backgroundColor: colors.background,
  },
  title: {
    flex: 1,
    marginLeft: spacing.s1,
    fontFamily: fonts.title,
    fontSize: 18,
    color: colors.text,
  },
  iconButton: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radio.full,
  },
  pressed: { opacity: 0.7 },
});
