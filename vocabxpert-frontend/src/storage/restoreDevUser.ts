import { appStorage } from './appStorage';

/**
 * Só em desenvolvimento e no app de teste (perfil preview): indica um usuário
 * criado antes do login, para vinculá-lo à conta que entrar neste aparelho.
 *
 * Serve quando o aparelho não tem mais o id antigo (app reinstalado). O app
 * pergunta antes de vincular. Depois, remova a linha do .env.local.
 */
export async function restoreDevUser(): Promise<void> {
  const isTestBuild = process.env.EXPO_PUBLIC_APP_VARIANT === 'preview';

  if (!__DEV__ && !isTestBuild) {
    return;
  }

  const userId = process.env.EXPO_PUBLIC_DEV_USER_ID?.trim();

  if (userId) {
    await appStorage.setItem('legacy-user-id', userId);
  }
}
