import axios from 'axios';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  claimLegacyUser,
  getRegisteredUser,
  type RegisteredUser,
} from '../services/auth/accountService';
import {
  AuthError,
  createAccount,
  linkGoogle,
  signInWithPassword,
  type FirebaseTokens,
  type GooglePendingLink,
  type SessionEndCode,
} from '../services/auth/firebaseAuth';
import {
  endSession,
  getSessionNumber,
  hasSavedSession,
  setSessionExpiredHandler,
  startSession,
} from '../services/auth/session';
import { signInWithGoogle as askGoogle } from '../services/auth/googleSignIn';
import { restoreAppLanguage } from '../i18n/i18n';
import { appStorage } from '../storage/appStorage';
import { restoreDevUser } from '../storage/restoreDevUser';

const USER_ID_KEY = 'x-user-id';
const DEFAULT_LIST_KEY = 'default-list-id';
/** Usuário criado neste aparelho antes de existir login. */
export const LEGACY_USER_ID_KEY = 'legacy-user-id';

/**
 * linkWords: entrou, mas há palavras antigas no aparelho sem dono.
 * onboarding: entrou e ainda não fez o cadastro inicial.
 */
export type AuthStatus =
  | 'loading'
  | 'signedOut'
  | 'linkWords'
  | 'onboarding'
  | 'ready';

type AuthContextValue = {
  status: AuthStatus;
  userId: string | null;
  /** Por que o app voltou sozinho para o login; null se a pessoa saiu. */
  sessionEndCode: SessionEndCode | null;
  signIn: (email: string, password: string) => Promise<void>;
  /**
   * Devolve um e-mail quando ele já tem conta com senha: entrar com ela uma
   * vez liga o Google à mesma conta. Nos outros casos, devolve null.
   */
  signInWithGoogle: (locale: string) => Promise<string | null>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  linkLegacyWords: () => Promise<void>;
  startFresh: () => void;
  completeOnboarding: (user: RegisteredUser) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function forgetUser() {
  await appStorage.removeItem(USER_ID_KEY);
  await appStorage.removeItem(DEFAULT_LIST_KEY);
  await appStorage.removeItem('onboarded');
}

/** O id salvo por versões sem login vira candidato a ser vinculado a uma conta. */
async function keepLegacyUser() {
  const legacyUserId = await appStorage.getItem(USER_ID_KEY);

  if (legacyUserId) {
    await appStorage.setItem(LEGACY_USER_ID_KEY, legacyUserId);
    await forgetUser();
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [userId, setUserId] = useState<string | null>(null);

  const [sessionEndCode, setSessionEndCode] = useState<SessionEndCode | null>(
    null
  );

  const openApp = useCallback(async (user: RegisteredUser) => {
    await appStorage.setItem(USER_ID_KEY, user.userId);

    if (user.defaultListId) {
      await appStorage.setItem(DEFAULT_LIST_KEY, user.defaultListId);
    } else {
      await appStorage.removeItem(DEFAULT_LIST_KEY);
    }

    setUserId(user.userId);
    setStatus('ready');
  }, []);

  const signOut = useCallback(async () => {
    await endSession();
    await forgetUser();
    setUserId(null);
    setStatus('signedOut');
  }, []);

  /** Pergunta à API quem é a conta que entrou e abre a tela certa. */
  const loadAccount = useCallback(async () => {
    const startedIn = getSessionNumber();
    const user = await getRegisteredUser();

    // Saiu da conta enquanto a API respondia.
    if (startedIn !== getSessionNumber()) return;

    if (user) {
      await openApp(user);
      return;
    }

    await forgetUser();
    setUserId(null);
    setStatus(
      (await appStorage.getItem(LEGACY_USER_ID_KEY)) ? 'linkWords' : 'onboarding'
    );
  }, [openApp]);

  useEffect(() => {
    setSessionExpiredHandler((code) => {
      setSessionEndCode(code);
      void signOut();
    });

    return () => setSessionExpiredHandler(null);
  }, [signOut]);

  useEffect(() => {
    async function restore() {
      await restoreAppLanguage();

      try {
        if (!(await hasSavedSession())) {
          await keepLegacyUser();
          await restoreDevUser();
          setStatus('signedOut');
          return;
        }

        const savedUserId = await appStorage.getItem(USER_ID_KEY);

        if (!savedUserId) {
          await loadAccount();
          return;
        }

        // Abre sem esperar a rede e confere a conta em seguida.
        setUserId(savedUserId);
        setStatus('ready');
        await loadAccount().catch(() => undefined);
      } catch (error) {
        console.warn('Não foi possível restaurar a sessão:', error);
        await signOut();
      }
    }

    void restore();
  }, [loadAccount, signOut]);

  const enter = useCallback(
    async (tokens: FirebaseTokens) => {
      await startSession(tokens);
      setSessionEndCode(null);

      try {
        await loadAccount();
      } catch {
        await signOut();
        throw new AuthError('server');
      }
    },
    [loadAccount, signOut]
  );

  const pendingGoogleLink = useRef<GooglePendingLink | null>(null);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const tokens = await signInWithPassword(email, password);
      const link = pendingGoogleLink.current;
      pendingGoogleLink.current = null;

      if (link && link.email.toLowerCase() === email.toLowerCase()) {
        // Se a ligação falhar, a senha continua valendo.
        await enter(await linkGoogle(tokens, link).catch(() => tokens));
        return;
      }

      await enter(tokens);
    },
    [enter]
  );

  const signInWithGoogle = useCallback(
    async (locale: string) => {
      pendingGoogleLink.current = null;

      const result = await askGoogle(locale);

      if (!result) return null; // Fechou a tela do Google.

      if ('pendingLink' in result) {
        pendingGoogleLink.current = result.pendingLink;
        return result.pendingLink.email;
      }

      await enter(result.tokens);

      return null;
    },
    [enter]
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string) =>
      enter(await createAccount(name, email, password)),
    [enter]
  );

  const linkLegacyWords = useCallback(async () => {
    const legacyUserId = await appStorage.getItem(LEGACY_USER_ID_KEY);

    if (legacyUserId) {
      try {
        const user = await claimLegacyUser(legacyUserId);

        await appStorage.removeItem(LEGACY_USER_ID_KEY);

        if (user) {
          await openApp(user);
          return;
        }
      } catch (error) {
        const responseStatus = axios.isAxiosError(error)
          ? error.response?.status
          : undefined;

        // 404: o usuário não existe mais ou já é de outra conta.
        // 409: esta conta já tem usuário, que loadAccount abre abaixo.
        if (responseStatus === 404) {
          await appStorage.removeItem(LEGACY_USER_ID_KEY);
        } else if (responseStatus !== 409) {
          throw error;
        }
      }
    }

    await loadAccount();
  }, [loadAccount, openApp]);

  // O id antigo continua salvo, para quem mudar de ideia com outra conta.
  const startFresh = useCallback(() => setStatus('onboarding'), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      userId,
      sessionEndCode,
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      linkLegacyWords,
      startFresh,
      completeOnboarding: openApp,
    }),
    [
      status,
      userId,
      sessionEndCode,
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      linkLegacyWords,
      startFresh,
      openApp,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }

  return context;
}
