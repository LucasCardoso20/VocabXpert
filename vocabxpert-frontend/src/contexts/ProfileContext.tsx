import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useAuth } from './AuthContext';
import { isSessionEnded } from '../services/auth/firebaseAuth';
import { setAppLanguage } from '../i18n/i18n';
import {
  activateLearningLanguage,
  getProfile,
  type LearningLanguage,
  type Profile,
} from '../services/profileService';

type ProfileContextValue = {
  profile: Profile | null;
  activeLanguage: LearningLanguage | null;
  isLoadingProfile: boolean;
  profileError: string | null;

  refreshProfile: () => Promise<void>;
  changeActiveLanguage: (languageId: string) => Promise<void>;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    /**
     * Sem login, ou durante o onboarding, ainda não existe usuário.
     * Não chamamos GET /profile nesse caso.
     */
    if (!userId) {
      setProfile(null);
      setProfileError(null);
      setIsLoadingProfile(false);
      return;
    }

    try {
      setIsLoadingProfile(true);
      setProfileError(null);

      const loadedProfile = await getProfile();

      setProfile(loadedProfile);
      setIsLoadingProfile(false);
    } catch (error: any) {
      // Continua em "carregando" até o login abrir, para a home não buscar
      // dados de uma conta que acabou de sair.
      if (isSessionEnded(error)) return;

      console.error(
        'Erro ao carregar perfil:',
        error?.response?.data || error?.message
      );

      setProfileError('Não foi possível carregar o perfil.');
      setIsLoadingProfile(false);
    }
  }, [userId]);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const nativeLanguage = profile?.nativeLanguage;

  // A interface acompanha o idioma nativo, inclusive quando ele muda no perfil.
  useEffect(() => {
    if (nativeLanguage) {
      void setAppLanguage(nativeLanguage);
    }
  }, [nativeLanguage]);

  const changeActiveLanguage = useCallback(
    async (languageId: string) => {
      if (!profile || profile.activeLanguageId === languageId) {
        return;
      }

      await activateLearningLanguage(languageId);

      /**
       * Rebuscamos o perfil completo em vez de alterar somente um campo
       * localmente. Assim Header, Home e futuras telas continuam coerentes.
       */
      await refreshProfile();
    },
    [profile, refreshProfile]
  );

  const activeLanguage = useMemo(() => {
    if (!profile?.activeLanguageId) {
      return null;
    }

    return (
      profile.languages.find(
        (language) => language.id === profile.activeLanguageId
      ) ?? null
    );
  }, [profile]);

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      activeLanguage,
      isLoadingProfile,
      profileError,
      refreshProfile,
      changeActiveLanguage,
    }),
    [
      profile,
      activeLanguage,
      isLoadingProfile,
      profileError,
      refreshProfile,
      changeActiveLanguage,
    ]
  );

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);

  if (!context) {
    throw new Error('useProfile deve ser usado dentro de ProfileProvider.');
  }

  return context;
}