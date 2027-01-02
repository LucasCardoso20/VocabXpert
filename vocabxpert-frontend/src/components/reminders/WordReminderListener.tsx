import type { ComponentType } from 'react';

import { remindersSupported } from '@/src/services/reminders/wordReminders';

// Só carrega o expo-notifications quando o app instalado tem a parte nativa dele.
const WordReminderListener: ComponentType = remindersSupported
  ? require('./DeviceReminderListener').default
  : () => null;

export default WordReminderListener;
