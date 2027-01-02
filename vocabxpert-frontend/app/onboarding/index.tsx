// app/onboarding/index.tsx

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, StyleSheet, Alert, Animated, Easing } from 'react-native';
import { useTranslation } from 'react-i18next'; // Importe o hook useTranslation
import apiClient from '../../src/api/client';
import { useAuth } from '../../src/contexts/AuthContext';
import { setAppLanguage } from '../../src/i18n/i18n';

import OnboardingHeader from '../../src/components/onboarding/OnboardingHeader';
import OnboardingStep1 from './step1';
import OnboardingStep2 from './step2';
import OnboardingStep3 from './step3';
import { APP_INTERESTS } from '../../src/data/appData';
import GoalChat from '../../src/screens/goal/components/GoalChat';
import type { GoalPlan } from '../../src/screens/goal/services/goalService';
import { useGoalChat } from '../../src/screens/goal/useGoalChat';

import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';


// Tipos para o estado do onboarding
interface OnboardingData {
  nativeLanguage: string | null;
  targetLanguage: string | null;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | null;
  interests: string[];
  goal: GoalPlan | null;
}

const TOTAL_STEPS = 4;

const OnboardingFlow: React.FC = () => {
  const { completeOnboarding } = useAuth();
  const { t } = useTranslation(); // Inicialize o hook de tradução
  const [currentStep, setCurrentStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    nativeLanguage: null,
    targetLanguage: null,
    level: null,
    interests: [],
    goal: null,
  });
  const { nativeLanguage, targetLanguage, level } = onboardingData;
  const chat = useGoalChat(
    nativeLanguage && targetLanguage && level
      ? { nativeLanguage, targetLanguage, level }
      : null
  );
  const [loading, setLoading] = useState(false);

const [navDirection, setNavDirection] = useState<'forward' | 'back'>('forward');

const stepOpacity = useRef(new Animated.Value(1)).current;
const stepTranslateX = useRef(new Animated.Value(0)).current;

useEffect(() => {
  stepOpacity.setValue(0);
  stepTranslateX.setValue(navDirection === 'forward' ? 24 : -24);

  Animated.parallel([
    Animated.timing(stepOpacity, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }),
    Animated.timing(stepTranslateX, {
      toValue: 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }),
  ]).start();
}, [currentStep, navDirection, stepOpacity, stepTranslateX]);

  const updateOnboardingData = useCallback((key: keyof OnboardingData, value: any) => {
    setOnboardingData(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleNext = useCallback(async () => {
    // Basic validation for each step
    if (currentStep === 1) {
      if (!onboardingData.nativeLanguage || !onboardingData.targetLanguage) {
        Alert.alert(t('onboarding.flow.alerts.attentionTitle'), t('onboarding.flow.alerts.selectLanguages')); // Usando a chave de tradução
        return;
      }
    } else if (currentStep === 2) {
      if (!onboardingData.level) {
        Alert.alert(t('onboarding.flow.alerts.attentionTitle'), t('onboarding.flow.alerts.selectLevel')); // Usando a chave de tradução
        return;
      }
    } else if (currentStep === TOTAL_STEPS) {
      if (onboardingData.interests.length === 0) {
        Alert.alert(t('onboarding.flow.alerts.attentionTitle'), t('onboarding.flow.alerts.selectInterest')); // Usando a chave de tradução
        return;
      }
      // Last step, submit data
      setLoading(true);
      try {
        // ✅ AQUI É ONDE ENVIAMOS OS DADOS PARA O BACKEND
        const response = await apiClient.post(
          '/onboarding',
          {
            nativeLanguage: onboardingData.nativeLanguage,
            targetLanguage: onboardingData.targetLanguage,
            level: onboardingData.level,
            interests: onboardingData.interests,
            customInterests: [],
            goal: onboardingData.goal ?? undefined,
          },
          {
            timeout: 90000,
          }
        );

        // Salva o usuário e libera a tela principal.
        await completeOnboarding(response.data);

        Alert.alert(t('onboarding.flow.alerts.successTitle'), t('onboarding.flow.alerts.successMessage')); // Usando a chave de tradução
      } catch (error: any) {
        console.error('Erro no onboarding:', error.response?.data || error.message);
        Alert.alert(t('onboarding.flow.alerts.errorTitle'), t('onboarding.flow.alerts.errorMessage')); // Usando a chave de tradução
      } finally {
        setLoading(false);
      }
      return;
    }
    setNavDirection('forward');
    setCurrentStep(prev => prev + 1);
  }, [currentStep, onboardingData, completeOnboarding, t]);

  /** Os interesses que a conversa revelou já chegam marcados na próxima etapa. */
  const leaveChat = (goal: GoalPlan | null) => {
    const suggested = (goal?.topics ?? []).filter((topic) =>
      APP_INTERESTS.some(({ id }) => id === topic)
    );
    setOnboardingData((prev) => ({
      ...prev,
      goal,
      interests: [...new Set([...prev.interests, ...suggested])],
    }));
    setNavDirection('forward');
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = useCallback(() => {
    if (currentStep > 1) {
      setNavDirection('back');
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <OnboardingStep1
            nativeLanguage={onboardingData.nativeLanguage}
            targetLanguage={onboardingData.targetLanguage}
            onNativeLanguageChange={(langId) => {
              updateOnboardingData('nativeLanguage', langId);
              void setAppLanguage(langId);
            }}
            onTargetLanguageChange={(langId) => updateOnboardingData('targetLanguage', langId)}
            onNext={handleNext}
            onBack={handleBack} // ✅ Passando onBack
            currentStep={currentStep} // ✅ Passando currentStep
            totalSteps={TOTAL_STEPS} // ✅ Passando totalSteps
          />
        );
      case 2:
        return (
          <OnboardingStep2
            level={onboardingData.level}
            onLevelChange={(levelId) => updateOnboardingData('level', levelId)}
            onNext={handleNext}
            onBack={handleBack} // ✅ Passando onBack
            currentStep={currentStep} // ✅ Passando currentStep
            totalSteps={TOTAL_STEPS} // ✅ Passando totalSteps
          />
        );
      case 3:
        return (
          <GoalChat
            chat={chat}
            confirmLabel={t('onboarding.common.continueButton')}
            onConfirm={leaveChat}
            onSkip={() => leaveChat(null)}
          />
        );
      case 4:
        return (
          <OnboardingStep3
            selectedInterests={onboardingData.interests}
            onInterestToggle={(interestId) => {
              const newInterests = onboardingData.interests.includes(interestId)
                ? onboardingData.interests.filter(id => id !== interestId)
                : [...onboardingData.interests, interestId];
              updateOnboardingData('interests', newInterests);
            }}
            onNext={handleNext}
            isLoading={loading}
            onBack={handleBack} // ✅ Passando onBack
            currentStep={currentStep} // ✅ Passando currentStep
            totalSteps={TOTAL_STEPS} // ✅ Passando totalSteps
          />
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.fullScreen}>
      <OnboardingHeader
        currentStep={currentStep}
        totalSteps={TOTAL_STEPS}
        onBack={handleBack}
      />
      <Animated.View
        style={[
          styles.stepContainer,
          {
            opacity: stepOpacity,
            transform: [{ translateX: stepTranslateX }],
          },
        ]}
      >
        {renderStep()}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  stepContainer: {
    flex: 1,
  }
});

export default OnboardingFlow;