import { requireOptionalNativeModule } from 'expo';

/**
 * Um aplicativo de desenvolvimento gerado antes do expo-notifications não tem a
 * parte nativa dele, e só importar a biblioteca já derruba o app. Nesse caso o
 * resto funciona e os lembretes ficam desligados até instalar um app novo.
 */
const hasNotifications =
  requireOptionalNativeModule('ExpoPushTokenManager') !== null;

if (!hasNotifications) {
  console.log(
    'Lembretes desligados: este app foi instalado sem o módulo de notificações.'
  );
}

const reminders: typeof import('./noReminders') = hasNotifications
  ? require('./deviceReminders')
  : require('./noReminders');

export const {
  remindersSupported,
  areRemindersOn,
  syncWordReminders,
  clearWordReminders,
  turnOffReminders,
  turnOnReminders,
} = reminders;
