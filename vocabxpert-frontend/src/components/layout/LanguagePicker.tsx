import React, { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProfile } from '@/src/contexts/ProfileContext';
import { getFlag } from '@/src/data/languageFlags';
import { colors } from '@/src/theme/colors';
import { radio } from '@/src/theme/radio';
import { spacing } from '@/src/theme/spacing';
import { fonts } from '@/src/theme/typography';
import Button from '../ui/Button';
import { IconButton } from '../ui/ScreenHeader';

/** Bandeira do idioma ativo. Ao tocar, abre a troca de idioma. */
export default function LanguagePicker() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, activeLanguage, changeActiveLanguage } = useProfile();

  const [isOpen, setIsOpen] = useState(false);
  const [changingLanguageId, setChangingLanguageId] = useState<string | null>(null);

  const getName = (code: string) =>
    t(`languagesScreen.languageNames.${code}`, { defaultValue: code.toUpperCase() });

  async function handleChangeLanguage(languageId: string) {
    if (languageId === activeLanguage?.id) {
      setIsOpen(false);
      return;
    }

    try {
      setChangingLanguageId(languageId);
      await changeActiveLanguage(languageId);
      setIsOpen(false);
    } catch (error: any) {
      console.error('Erro ao alterar idioma ativo:', error?.response?.data || error?.message);
    } finally {
      setChangingLanguageId(null);
    }
  }

  return (
    <>
      <Pressable
        style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
        onPress={() => setIsOpen(true)}
        disabled={!profile || profile.languages.length === 0}
        accessibilityRole="button"
        accessibilityLabel={`${t('home.header.languageTitle')}: ${
          activeLanguage ? getName(activeLanguage.language) : '-'
        }`}
      >
        <Text style={styles.triggerFlag}>{getFlag(activeLanguage?.language)}</Text>
        {activeLanguage ? (
          <Text style={styles.triggerText} numberOfLines={1}>
            {getName(activeLanguage.language)}
          </Text>
        ) : null}
        <Ionicons name="chevron-down" size={16} color={colors.muted} />
      </Pressable>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setIsOpen(false)} accessible={false}>
          <Pressable
            style={[styles.sheet, { paddingBottom: insets.bottom + spacing.s5 }]}
            accessible={false}
          >
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{t('home.header.languageTitle')}</Text>
              <IconButton icon="close" label={t('common.close')} onPress={() => setIsOpen(false)} />
            </View>

            {profile?.languages.map((language) => {
              const isActive = language.id === activeLanguage?.id;

              return (
                <Pressable
                  key={language.id}
                  style={[styles.language, isActive && styles.languageActive]}
                  disabled={Boolean(changingLanguageId)}
                  onPress={() => void handleChangeLanguage(language.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                >
                  <Text style={styles.languageFlag}>{getFlag(language.language)}</Text>
                  <View style={styles.languageTexts}>
                    <Text style={styles.languageName}>{getName(language.language)}</Text>
                    <Text style={styles.languageLevel}>
                      {t(`levels.${language.level.toLowerCase()}.label`)}
                    </Text>
                  </View>
                  {language.id === changingLanguageId ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : isActive ? (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                  ) : null}
                </Pressable>
              );
            })}

            <Button
              variant="soft"
              icon="language-outline"
              label={t('home.header.manageLanguages')}
              onPress={() => {
                setIsOpen(false);
                router.push('/languages');
              }}
              style={styles.manage}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    minHeight: 46,
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.s3,
    borderRadius: radio.full,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.7 },
  triggerFlag: { fontSize: 20 },
  triggerText: {
    flexShrink: 1,
    fontFamily: 'DM Sans SemiBold',
    fontSize: 14,
    color: colors.text,
  },

  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.overlay },
  sheet: {
    gap: spacing.s2,
    paddingHorizontal: spacing.s5,
    paddingTop: spacing.s5,
    borderTopLeftRadius: radio.xl,
    borderTopRightRadius: radio.xl,
    backgroundColor: colors.background,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.s2,
  },
  sheetTitle: { flex: 1, fontFamily: fonts.title, fontSize: 24, color: colors.text },
  language: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    paddingHorizontal: spacing.s4,
    borderRadius: radio.md,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.surface,
  },
  languageActive: { borderColor: colors.primary },
  languageFlag: { fontSize: 28 },
  languageTexts: { flex: 1 },
  languageName: { fontFamily: 'DM Sans Bold', fontSize: 16, color: colors.text },
  languageLevel: { marginTop: 2, fontFamily: 'DM Sans', fontSize: 13, color: colors.muted },
  manage: { marginTop: spacing.s2 },
});
