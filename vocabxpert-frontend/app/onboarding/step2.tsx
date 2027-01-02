// app/onboarding/step2.tsx

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next'; // Importe o hook useTranslation
import SelectionBox from '../../src/components/onboarding/SelectionBox';
import GraphIcon from '../../src/components/icons/GraphIcon';
import Vox from '../../src/components/brand/Vox';
import Button from '../../src/components/ui/Button';
import { levels } from '../../src/data/onboardingData';
import { colors } from '../../src/theme/colors';
import { fonts } from '../../src/theme/typography';
import { spacing } from '../../src/theme/spacing';
import { radio } from '../../src/theme/radio';

interface Step2Props {
  level: string | null;
  onLevelChange: (levelId: string) => void;
  onNext: () => void;
  onBack: () => void; // ✅ Adicionado onBack prop
  currentStep: number; // ✅ Adicionado currentStep
  totalSteps: number; // ✅ Adicionado totalSteps
}

const OnboardingStep2: React.FC<Step2Props> = ({
  level,
  onLevelChange,
  onNext,
  onBack,
  currentStep,
  totalSteps,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation(); // Inicialize o hook de tradução
  const isNextDisabled = !level;

  return (
    <View style={styles.fullScreen}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.vox}>
          <Vox mood="think" size={112} animated />
        </View>
        <Text style={styles.title}>{t('onboarding.step2.title')}</Text>
        <View style={styles.levelOptions}>
          {levels.map((lvl) => (
            <SelectionBox
              key={lvl.id}
              label={t(lvl.label)}
              description={t(lvl.description)}
              icon={<GraphIcon color={colors.primary} size={24} />}
              isSelected={level === lvl.id}
              onPress={() => onLevelChange(lvl.id)}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.s3 }]}>
        <Button label={t('onboarding.common.continueButton')} onPress={onNext} disabled={isNextDisabled} />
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
  levelOptions: {
    marginTop: spacing.s3,
  },
});

export default OnboardingStep2;