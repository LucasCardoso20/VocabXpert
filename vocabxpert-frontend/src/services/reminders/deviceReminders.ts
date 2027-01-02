import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

import apiClient from '../../api/client';
import i18n from '../../i18n/i18n';
import { appStorage } from '../../storage/appStorage';
import { colors } from '../../theme/colors';
import {
  planReminders,
  type QueuePosition,
  type ReminderWord,
} from './planReminders';

/**
 * As notificações são agendadas no próprio celular, com um mês de antecedência.
 * Assim elas chegam sem internet e sem depender do servidor, que dorme.
 * Cada vez que a tela inicial carrega, a fila é completada.
 */
export const remindersSupported: boolean = true;

const CHANNEL_ID = 'word-reminders';
const TURNED_OFF_KEY = 'word-reminders-off';
const ASKED_KEY = 'word-reminders-asked';
const MAX_TITLE_LENGTH = 60;

type ReminderData = { vocabId: string; createdAt: string; at: number };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// Muda ao sair da conta ou desligar, para descartar um agendamento em andamento.
let generation = 0;
let queue: Promise<unknown> = Promise.resolve();

/** Um agendamento por vez, para dois não misturarem as filas. */
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task);
  queue = result.catch(() => undefined);
  return result;
}

function isAllowed({ granted, status }: Notifications.NotificationPermissionsStatus) {
  return granted && status === 'granted';
}

async function askPermission(): Promise<Notifications.NotificationPermissionsStatus> {
  await createChannel();
  await appStorage.setItem(ASKED_KEY, '1');

  return Notifications.requestPermissionsAsync();
}

async function createChannel() {
  // O Android 13+ só mostra o pedido de permissão depois que existe um canal.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: i18n.t('wordReminders.title'),
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

export async function areRemindersOn(): Promise<boolean> {
  if (await appStorage.getItem(TURNED_OFF_KEY)) return false;

  return isAllowed(await Notifications.getPermissionsAsync());
}

async function schedule(startedIn: number) {
  const { data } = await apiClient.get<{ items: ReminderWord[] }>('/reminders/words');

  if (startedIn !== generation) return;

  if (data.items.length > 0) {
    // Pede uma única vez, quando já existe palavra para lembrar. Depois, só pelo perfil.
    const asked = await appStorage.getItem(ASKED_KEY);
    const permission = await Notifications.getPermissionsAsync();

    if (!isAllowed(permission)) {
      if (asked || !permission.canAskAgain) return;
      if (!isAllowed(await askPermission())) return;
    }

    await createChannel();
  }

  const pending = (await Notifications.getAllScheduledNotificationsAsync())
    .map(({ identifier, content }) => ({
      identifier,
      title: content.title,
      body: content.body,
      data: content.data as ReminderData,
    }))
    .sort((a, b) => a.data.at - b.data.at);

  const now = new Date();
  const upcoming = pending.find(({ data: { at } }) => at > now.getTime());
  const next: QueuePosition | null = upcoming
    ? { id: upcoming.data.vocabId, createdAt: upcoming.data.createdAt }
    : null;
  const reminders = planReminders(data.items, now, next);
  const planned = new Set(reminders.map(({ identifier }) => identifier));

  for (const { identifier, data: { at } } of pending) {
    // O Android pode entregar com até uma hora de atraso: a que já venceu ainda vai chegar.
    if (at > now.getTime() && !planned.has(identifier)) {
      await Notifications.cancelScheduledNotificationAsync(identifier);
    }
  }

  for (const { identifier, at, word, example } of reminders) {
    if (startedIn !== generation) return;

    const wordAndTranslation = `${word.word} · ${word.translation}`;
    // O título da notificação só tem uma linha: uma frase vai inteira no corpo.
    const isLong = wordAndTranslation.length > MAX_TITLE_LENGTH;
    const title = isLong ? i18n.t('wordReminders.phraseTitle') : wordAndTranslation;
    const body = isLong
      ? `${word.word}\n${word.translation}`
      : example
        ? `“${example}”`
        : i18n.t('wordReminders.noExample');
    const current = pending.find((item) => item.identifier === identifier);

    if (
      current?.title === title &&
      current.body === body &&
      current.data.at === at &&
      current.data.vocabId === word.id
    ) {
      continue;
    }

    const reminderData: ReminderData = {
      vocabId: word.id,
      createdAt: word.createdAt,
      at,
    };

    await Notifications.scheduleNotificationAsync({
      identifier,
      content: { title, body, data: reminderData, color: colors.primary },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: at,
        channelId: CHANNEL_ID,
      },
    });
  }
}

/** Completa a fila de notificações. Nunca lança erro: a tela que chamou segue normal. */
export async function syncWordReminders(): Promise<void> {
  const startedIn = generation;

  await enqueue(async () => {
    if (startedIn !== generation) return;
    if (await appStorage.getItem(TURNED_OFF_KEY)) return;

    await schedule(startedIn);
  }).catch((error) => {
    console.warn('Não foi possível agendar os lembretes:', error?.message ?? error);
  });
}

/** Ao sair da conta, as palavras dela não podem continuar aparecendo. */
export async function clearWordReminders(): Promise<void> {
  generation += 1;
  await enqueue(() => Notifications.cancelAllScheduledNotificationsAsync());
}

export async function turnOffReminders(): Promise<void> {
  await appStorage.setItem(TURNED_OFF_KEY, '1');
  await clearWordReminders();
}

/** Devolve false quando só dá para permitir pelos ajustes do celular, que são abertos. */
export async function turnOnReminders(): Promise<boolean> {
  await appStorage.removeItem(TURNED_OFF_KEY);

  if (!isAllowed(await Notifications.getPermissionsAsync())) {
    const permission = await askPermission();

    if (!isAllowed(permission)) {
      if (!permission.canAskAgain) await Linking.openSettings();
      return false;
    }
  }

  void syncWordReminders();
  return true;
}
