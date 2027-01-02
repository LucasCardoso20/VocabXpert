import { GOOGLE_APP_URL } from '@/src/services/auth/googleSignIn';

/**
 * A volta do login com Google abre o app por um link. Quem espera por ele é o
 * googleSignIn; o roteador não deve trocar de tela.
 */
export function redirectSystemPath({
  path,
  initial,
}: {
  path: string;
  initial: boolean;
}) {
  if (!path.startsWith(GOOGLE_APP_URL)) return path;

  return initial ? '/login' : '';
}
