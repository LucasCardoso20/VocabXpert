import axios from 'axios';

/**
 * Login do Firebase pela API REST oficial. Dispensa módulos nativos, então
 * funciona no app já instalado, sem gerar outro APK.
 *
 * https://firebase.google.com/docs/reference/rest/auth
 */
const ACCOUNTS_URL = 'https://identitytoolkit.googleapis.com/v1/accounts';
const TOKEN_URL = 'https://securetoken.googleapis.com/v1/token';

export type FirebaseTokens = {
  idToken: string;
  refreshToken: string;
  expiresInSeconds: number;
};

export type AuthErrorCode =
  | 'notConfigured'
  | 'emailInUse'
  | 'wrongCredentials'
  | 'weakPassword'
  | 'invalidEmail'
  | 'tooManyAttempts'
  | 'disabled'
  | 'sessionExpired'
  | 'network'
  | 'server'
  | 'unknown';

export class AuthError extends Error {
  constructor(public readonly code: AuthErrorCode) {
    super(code);
    this.name = 'AuthError';
  }
}

export type SessionEndCode = 'sessionExpired' | 'disabled';

/** O Firebase não aceita mais o login salvo: só entrando de novo. */
export function isSessionEnded(
  error: unknown
): error is AuthError & { code: SessionEndCode } {
  return (
    error instanceof AuthError &&
    (error.code === 'sessionExpired' || error.code === 'disabled')
  );
}

const ERROR_CODES: Record<string, AuthErrorCode> = {
  EMAIL_EXISTS: 'emailInUse',
  INVALID_LOGIN_CREDENTIALS: 'wrongCredentials',
  EMAIL_NOT_FOUND: 'wrongCredentials',
  INVALID_PASSWORD: 'wrongCredentials',
  WEAK_PASSWORD: 'weakPassword',
  PASSWORD_DOES_NOT_MEET_REQUIREMENTS: 'weakPassword',
  INVALID_EMAIL: 'invalidEmail',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'tooManyAttempts',
  USER_DISABLED: 'disabled',
  TOKEN_EXPIRED: 'sessionExpired',
  USER_NOT_FOUND: 'sessionExpired',
  INVALID_REFRESH_TOKEN: 'sessionExpired',
  OPERATION_NOT_ALLOWED: 'notConfigured',
  CONFIGURATION_NOT_FOUND: 'notConfigured',
};

function getApiKey(): string {
  const key = process.env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim();

  if (!key) throw new AuthError('notConfigured');

  return key;
}

function toAuthError(error: unknown): AuthError {
  if (error instanceof AuthError) return error;
  if (!axios.isAxiosError(error)) return new AuthError('unknown');
  if (!error.response) return new AuthError('network');

  // Ex.: "WEAK_PASSWORD : Password should be at least 6 characters"
  const message = String(error.response.data?.error?.message ?? '');
  const code = message.split(' ')[0];

  if (message.startsWith('API key not valid')) {
    return new AuthError('notConfigured');
  }

  return new AuthError(ERROR_CODES[code] ?? 'unknown');
}

async function callAccounts(
  action: string,
  body: Record<string, unknown>,
  headers?: Record<string, string>
) {
  try {
    const { data } = await axios.post(`${ACCOUNTS_URL}:${action}`, body, {
      params: { key: getApiKey() },
      headers,
      timeout: 15000,
    });

    return data;
  } catch (error) {
    throw toAuthError(error);
  }
}

function toTokens(data: any): FirebaseTokens {
  return {
    idToken: data.idToken,
    refreshToken: data.refreshToken,
    expiresInSeconds: Number(data.expiresIn),
  };
}

export async function signInWithPassword(email: string, password: string) {
  return toTokens(
    await callAccounts('signInWithPassword', {
      email,
      password,
      returnSecureToken: true,
    })
  );
}

const GOOGLE = 'google.com';

/** Endereço da tela de login do Google e a chave que amarra a resposta a este pedido. */
export async function startGoogleSignIn(continueUri: string, locale: string) {
  const data = await callAccounts('createAuthUri', {
    providerId: GOOGLE,
    continueUri,
    authFlowType: 'CODE_FLOW',
    customParameter: { prompt: 'select_account', hl: locale },
  });

  return { authUri: String(data.authUri), sessionId: String(data.sessionId) };
}

export type GoogleSignInResult =
  | { tokens: FirebaseTokens }
  /** Conta com senha no mesmo e-mail, que o Google não garante ser da pessoa. */
  | { pendingLink: GooglePendingLink };

export type GooglePendingLink = { email: string; pendingToken: string };

/** O Firebase troca o código do Google com a chave secreta que só ele guarda. */
export async function finishGoogleSignIn(
  responseUrl: string,
  sessionId: string
): Promise<GoogleSignInResult> {
  const data = await callAccounts('signInWithIdp', {
    requestUri: responseUrl,
    sessionId,
    returnSecureToken: true,
    returnIdpCredential: true,
  });

  if (data.needConfirmation) {
    return {
      pendingLink: { email: data.email, pendingToken: data.pendingToken },
    };
  }

  if (!data.idToken) throw new AuthError('unknown');

  return { tokens: toTokens(data) };
}

/** Liga o Google à conta com senha que acabou de entrar. */
export async function linkGoogle(
  tokens: FirebaseTokens,
  { pendingToken }: GooglePendingLink
): Promise<FirebaseTokens> {
  const data = await callAccounts('signInWithIdp', {
    requestUri: 'http://localhost',
    idToken: tokens.idToken,
    pendingToken,
    returnSecureToken: true,
  });

  return data.idToken ? toTokens(data) : tokens;
}

export async function createAccount(
  name: string,
  email: string,
  password: string
): Promise<FirebaseTokens> {
  const tokens = toTokens(
    await callAccounts('signUp', { email, password, returnSecureToken: true })
  );

  try {
    // O nome vai dentro do próximo token, e a API o usa ao criar o usuário.
    await callAccounts('update', {
      idToken: tokens.idToken,
      displayName: name,
      returnSecureToken: false,
    });

    return await refreshTokens(tokens.refreshToken);
  } catch {
    // A conta já existe. O nome pode ser ajustado depois, no perfil.
    return tokens;
  }
}

export async function requestPasswordReset(email: string, locale: string) {
  try {
    await callAccounts(
      'sendOobCode',
      { requestType: 'PASSWORD_RESET', email },
      { 'X-Firebase-Locale': locale }
    );
  } catch (error) {
    // Não revela se o e-mail tem conta.
    if (error instanceof AuthError && error.code === 'wrongCredentials') return;

    throw error;
  }
}

export async function refreshTokens(
  refreshToken: string
): Promise<FirebaseTokens> {
  try {
    const { data } = await axios.post(
      TOKEN_URL,
      `grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshToken)}`,
      {
        params: { key: getApiKey() },
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 15000,
      }
    );

    return {
      idToken: data.id_token,
      refreshToken: data.refresh_token,
      expiresInSeconds: Number(data.expires_in),
    };
  } catch (error) {
    throw toAuthError(error);
  }
}
