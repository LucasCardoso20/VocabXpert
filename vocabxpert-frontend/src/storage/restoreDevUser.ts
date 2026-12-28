import { appStorage } from './appStorage';

/**
 * Só em desenvolvimento: entra no app com um usuário que já existe no banco.
 *
 * O app não tem login, então uma instalação nova começa sem usuário.
 * Defina EXPO_PUBLIC_DEV_USER_ID no .env.local, abra o app uma vez e
 * depois remova a linha: o id fica salvo no aparelho.
 */
export async function restoreDevUser(): Promise<void> {
  if (!__DEV__) {
    return;
  }

  const userId = process.env.EXPO_PUBLIC_DEV_USER_ID?.trim();

  if (!userId || (await appStorage.getItem('x-user-id')) === userId) {
    return;
  }

  await appStorage.setItem('x-user-id', userId);
  // A lista padrão salva pertence ao usuário anterior.
  await appStorage.removeItem('default-list-id');
  await appStorage.setItem('onboarded', 'true');
}
