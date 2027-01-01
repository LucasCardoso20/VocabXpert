/** Horários locais do celular em que as notificações chegam. */
export const REMINDER_HOURS = [9, 19];
// O iPhone guarda no máximo 64 notificações agendadas por app.
const DAYS_AHEAD = 30;

export type ReminderWord = {
  id: string;
  word: string;
  translation: string;
  examples: string[];
  createdAt: string;
};

export type Reminder = {
  /** Fixo por dia e horário, para um novo agendamento substituir o anterior. */
  identifier: string;
  /** Milissegundos. */
  at: number;
  word: ReminderWord;
  example: string | null;
};

/** Palavra da próxima notificação já agendada; a fila continua a partir dela. */
export type QueuePosition = Pick<ReminderWord, 'id' | 'createdAt'>;

function compareWords(a: QueuePosition, b: QueuePosition) {
  return (
    Date.parse(a.createdAt) - Date.parse(b.createdAt) ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );
}

/**
 * Distribui as palavras pelos próximos horários, em ordem de criação, e só
 * repete uma palavra depois de passar por todas.
 */
export function planReminders(
  words: ReminderWord[],
  now: Date,
  next: QueuePosition | null
): Reminder[] {
  if (words.length === 0) return [];

  const queue = [...words].sort(compareWords);
  // Se a próxima palavra foi apagada, segue para a seguinte.
  const start = next
    ? Math.max(0, queue.findIndex((word) => compareWords(word, next) >= 0))
    : 0;

  const reminders: Reminder[] = [];

  for (let day = 0; day < DAYS_AHEAD; day += 1) {
    for (const hour of REMINDER_HOURS) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + day,
        hour
      );

      if (date <= now) continue;

      const word = queue[(start + reminders.length) % queue.length];
      // O dia do mês varia o exemplo quando a palavra volta.
      const example = word.examples.length
        ? word.examples[date.getDate() % word.examples.length]
        : null;

      reminders.push({
        identifier: `word-reminder-${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}-${hour}`,
        at: date.getTime(),
        word,
        example,
      });
    }
  }

  return reminders;
}
