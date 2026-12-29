import { appStorage } from '../../storage/appStorage';
import {
  AuthError,
  refreshTokens,
  type FirebaseTokens,
} from './firebaseAuth';

const REFRESH_TOKEN_KEY = 'firebase-refresh-token';
const RENEW_BEFORE_MS = 60_000;

let current: { idToken: string; expiresAt: number } | null = null;
let pendingRefresh: Promise<string | null> | null = null;
// Muda a cada entrada ou saída, para descartar renovações de uma sessão anterior.
let sessionNumber = 0;
let onExpired: (() => void) | null = null;

export function setSessionExpiredHandler(handler: (() => void) | null) {
  onExpired = handler;
}

async function save(tokens: FirebaseTokens) {
  current = {
    idToken: tokens.idToken,
    expiresAt: Date.now() + tokens.expiresInSeconds * 1000,
  };
  await appStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

export async function startSession(tokens: FirebaseTokens) {
  sessionNumber += 1;
  pendingRefresh = null;
  await save(tokens);
}

export async function endSession() {
  sessionNumber += 1;
  current = null;
  pendingRefresh = null;
  await appStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function getSessionNumber() {
  return sessionNumber;
}

export async function hasSavedSession(): Promise<boolean> {
  return Boolean(await appStorage.getItem(REFRESH_TOKEN_KEY));
}

async function refresh(): Promise<string | null> {
  const startedIn = sessionNumber;
  const refreshToken = await appStorage.getItem(REFRESH_TOKEN_KEY);

  if (!refreshToken) return null;

  try {
    const tokens = await refreshTokens(refreshToken);

    if (startedIn !== sessionNumber) return null;

    await save(tokens);

    return tokens.idToken;
  } catch (error) {
    const sessionIsOver =
      error instanceof AuthError &&
      (error.code === 'sessionExpired' || error.code === 'disabled');

    if (sessionIsOver && startedIn === sessionNumber) onExpired?.();

    throw error;
  }
}

/** Token para chamar a API, renovado quando está perto de vencer. */
export async function getIdToken(): Promise<string | null> {
  if (current && current.expiresAt - Date.now() > RENEW_BEFORE_MS) {
    return current.idToken;
  }

  if (!pendingRefresh) {
    const request = refresh().finally(() => {
      if (pendingRefresh === request) pendingRefresh = null;
    });
    pendingRefresh = request;
  }

  return pendingRefresh;
}
