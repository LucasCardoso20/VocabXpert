// app/onboarding/step1.tsx

import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next'; // Importe o hook useTranslation
import SelectionBox from '../../src/components/onboarding/SelectionBox';
import LanguageDropdown from '../../src/components/onboarding/LanguageDropdown';
import SearchIcon from '../../src/components/icons/SearchIcon';
import Vox from '../../src/components/brand/Vox';
import Button from '../../src/components/ui/Button';
import { languages } from '../../src/data/onboardingData';
import { colors } from '../../src/theme/colors';
import { fonts } from '../../src/theme/typography';
import { spacing } from '../../src/theme/spacing';
import { radio } from '../../src/theme/radio';

interface Step1Props {
  nativeLanguage: string | null;
  targetLanguage: string | null;
  onNativeLanguageChange: (langId: string) => void;
  onTargetLanguageChange: (langId: string) => void;
  onNext: () => void;
  onBack: () => void; // ✅ Adicionado onBack prop
  currentStep: number; // ✅ Adicionado currentStep
  totalSteps: number; // ✅ Adicionado totalSteps
}

const OnboardingStep1: React.FC<Step1Props> = ({
  nativeLanguage,
  targetLanguage,
  onNativeLanguageChange,
  onTargetLanguageChange,
  onNext,
  onBack,
  currentStep,
  totalSteps,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation(); // Inicialize o hook de tradução
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLanguages = languages.filter(lang =>
    t(lang.nameKey).toLowerCase().includes(searchQuery.toLowerCase()) && lang.id !== nativeLanguage
  );

  const isNextDisabled = !nativeLanguage || !targetLanguage;

  return (
    <View style={styles.fullScreen}>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.vox}>
          <Vox mood="wave" size={112} animated />
        </View>
        <Text style={styles.title}>{t('onboarding.step1.nativeLanguageTitle')}</Text>
        <LanguageDropdown
          label={t('onboarding.step1.nativeLanguageLabel')}
          selectedLanguageId={nativeLanguage}
          onSelectLanguage={onNativeLanguageChange}
        />

        <Text style={styles.title}>{t('onboarding.step1.targetLanguageTitle')}</Text>
        <View style={[styles.searchInputContainer]}>
          <SearchIcon color={colors.light} size={18} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('onboarding.step1.searchPlaceholder')}
            placeholderTextColor={colors.light}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.languageOptions}>
          {filteredLanguages.map((lang) => (
            <SelectionBox
              key={lang.id}
              label={t(lang.nameKey)}
              icon={<Text style={styles.flagIcon}>{lang.flag}</Text>}
              isSelected={targetLanguage === lang.id}
              onPress={() => onTargetLanguageChange(lang.id)}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.s3 }]}>
        <Button label={t('onboarding.step1.continueButton')} onPress={onNext} disabled={isNextDisabled} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.s5, // Added horizontal padding
    paddingTop: spacing.s5,
    paddingBottom: spacing.s8, // Espaço para o botão
  },
  vox: { alignItems: 'center', marginBottom: spacing.s3 },
  footer: { paddingHorizontal: spacing.s5, paddingTop: spacing.s3 },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
    color: colors.text,
    marginBottom: spacing.s4,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radio.md,
    paddingHorizontal: spacing.s4,
    height: 52,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: spacing.s4,
  },
  searchInput: {
    flex: 1,
    marginLeft: spacing.s2,
    fontSize: 15,
    fontFamily: 'DM Sans',
    color: colors.text,
  },
  languageOptions: {
    marginTop: spacing.s3,
  },
  flagIcon: {
    fontSize: 20,
  },
});

export default OnboardingStep1;