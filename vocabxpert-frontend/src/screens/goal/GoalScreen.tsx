import React, { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import StatusView from '../../components/ui/StatusView';
import { useProfile } from '../../contexts/ProfileContext';
import GoalChat from './components/GoalChat';
import { saveGoal, type GoalPlan } from './services/goalService';
import { useGoalChat } from './useGoalChat';

/** A mesma conversa do cadastro, para definir ou mudar o objetivo do idioma ativo. */
export default function GoalScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { profile, activeLanguage, refreshProfile } = useProfile();
  const [saving, setSaving] = useState(false);

  const chat = useGoalChat(
    profile && activeLanguage
      ? {
          nativeLanguage: profile.nativeLanguage,
          targetLanguage: activeLanguage.language,
          level: activeLanguage.level,
        }
      : null
  );

  if (!activeLanguage) return <StatusView mood="think" message={t('profile.loadingProfile')} />;

  const save = async (plan: GoalPlan) => {
    try {
      setSaving(true);
      await saveGoal(activeLanguage.id, plan);
      await refreshProfile();
      if (router.canGoBack()) router.back();
      else router.replace('/profile');
    } catch {
      Alert.alert(t('profile.errors.saveProfileTitle'), t('goalChat.saveError'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <GoalChat
      chat={chat}
      confirmLabel={t('goalChat.save')}
      confirming={saving}
      onConfirm={(plan) => void save(plan)}
    />
  );
}
