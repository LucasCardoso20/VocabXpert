import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, StyleSheet, Switch, Text, View } from 'react-native';

import { getDateLocale } from '@/src/i18n/i18n';
import { REMINDER_HOURS } from '@/src/services/reminders/planReminders';
import {
  areRemindersOn,
  remindersSupported,
  syncWordReminders,
  turnOffReminders,
  turnOnReminders,
} from '@/src/services/reminders/wordReminders';
import { colors } from '@/src/theme/colors';
import { radio } from '@/src/theme/radio';
import { spacing } from '@/src/theme/spacing';

/** 9:00 em português, 9:00 AM em inglês. */
function formatHour(hour: number) {
  return new Date(2027, 0, 1, hour).toLocaleTimeString(getDateLocale(), {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function WordRemindersCard() {
  const { t } = useTranslation();
  const [morning, evening] = REMINDER_HOURS.map(formatHour);
  const [isOn, setIsOn] = useState(false);
  const [isChanging, setIsChanging] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!remindersSupported) return;

      const refresh = () =>
        areRemindersOn().then(setIsOn).catch(() => undefined);

      void refresh();

      // A permissão pode ter mudado nos ajustes do celular.
      const subscription = AppState.addEventListener('change', (state) => {
        if (state !== 'active') return;
        void refresh();
        void syncWordReminders();
      });

      return () => subscription.remove();
    }, [])
  );

  const handleChange = async (turnOn: boolean) => {
    setIsChanging(true);
    setIsOn(turnOn);

    try {
      if (turnOn) {
        setIsOn(await turnOnReminders());
      } else {
        await turnOffReminders();
      }
    } catch (error) {
      console.warn('Não foi possível mudar os lembretes:', error);
      setIsOn(await areRemindersOn().catch(() => false));
    } finally {
      setIsChanging(false);
    }
  };

  if (!remindersSupported) return null;

  return (
    <View style={styles.card}>
      <View style={styles.texts}>
        <Text style={styles.title}>{t('wordReminders.title')}</Text>
        <Text style={styles.description}>
          {t('wordReminders.description', { morning, evening })}
        </Text>
      </View>

      <Switch
        value={isOn}
        disabled={isChanging}
        onValueChange={(value) => void handleChange(value)}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#FFFFFF"
        accessibilityLabel={t('wordReminders.title')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    padding: spacing.s4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radio.lg,
    backgroundColor: colors.surface,
  },
  texts: { flex: 1 },
  title: {
    color: colors.text,
    fontFamily: 'DM Sans Bold',
    fontSize: 16,
  },
  description: {
    marginTop: spacing.s1,
    color: colors.muted,
    fontFamily: 'DM Sans',
    fontSize: 13,
    lineHeight: 19,
  },
});
