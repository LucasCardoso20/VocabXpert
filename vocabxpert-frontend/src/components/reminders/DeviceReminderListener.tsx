import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { useAuth } from '@/src/contexts/AuthContext';
import { clearWordReminders } from '@/src/services/reminders/deviceReminders';

/** Abre a palavra ao tocar na notificação e limpa a fila ao sair da conta. */
export default function DeviceReminderListener() {
  const router = useRouter();
  const { status } = useAuth();
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (status !== 'signedOut') return;

    clearWordReminders().catch((error) =>
      console.warn('Não foi possível limpar os lembretes:', error)
    );
  }, [status]);

  useEffect(() => {
    if (!response || status === 'loading') return;

    // Sem isso, a mesma notificação abriria a palavra de novo.
    Notifications.clearLastNotificationResponse();

    const vocabId = response.notification.request.content.data?.vocabId;

    if (status === 'ready' && typeof vocabId === 'string') {
      router.push({ pathname: '/vocab/[vocabId]', params: { vocabId } });
    }
  }, [response, router, status]);

  return null;
}
