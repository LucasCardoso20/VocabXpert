import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

import {
  AuthError,
  finishGoogleSignIn,
  startGoogleSignIn,
  type GoogleSignInResult,
} from './firebaseAuth';

/**
 * O Google só devolve o login para um endereço https cadastrado, mesmo quando
 * o app usa o servidor do computador. Por isso é sempre o servidor da internet.
 */
const CALLBACK_ORIGIN = 'https://vocabxpert-api.onrender.com';
const CALLBACK_URL = `${CALLBACK_ORIGIN}/auth/google/callback`;

/** Por onde a página do servidor abre o app. Usa o "scheme" do app.json. */
export const GOOGLE_APP_URL = 'vocabxpertfrontend://login';

/**
 * Abre o Google no navegador do aparelho. Usa só módulos que já estavam no
 * primeiro APK. Devolve null se a pessoa desistir.
 */
export async function signInWithGoogle(
  locale: string
): Promise<GoogleSignInResult | null> {
  const isWeb = Platform.OS === 'web';
  const callbackUrl = isWeb ? `${window.location.origin}/login` : CALLBACK_URL;
  const returnUrl = isWeb ? callbackUrl : GOOGLE_APP_URL;

  // O servidor pode estar dormindo: acorda enquanto a pessoa escolhe a conta.
  if (!isWeb) void fetch(`${CALLBACK_ORIGIN}/health`).catch(() => undefined);

  const { authUri, sessionId } = await startGoogleSignIn(callbackUrl, locale);
  const result = await WebBrowser.openAuthSessionAsync(authUri, returnUrl);

  if (result.type !== 'success') return null;

  const [, query = ''] = result.url.split('#')[0].split('?');
  const params = new URLSearchParams(query);

  if (params.get('error') === 'access_denied') return null;
  if (!params.get('code')) throw new AuthError('unknown');

  return finishGoogleSignIn(`${callbackUrl}?${query}`, sessionId);
}
