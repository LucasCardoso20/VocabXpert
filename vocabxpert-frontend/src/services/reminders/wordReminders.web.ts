// O navegador não agenda notificações.
export const remindersSupported = false;

export async function areRemindersOn(): Promise<boolean> {
  return false;
}

export async function syncWordReminders(): Promise<void> {}

export async function clearWordReminders(): Promise<void> {}

export async function turnOffReminders(): Promise<void> {}

export async function turnOnReminders(): Promise<boolean> {
  return false;
}
