import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import {
  cacheInitialStudyExercise,
  createStudySession,
  type CreateStudySessionBody,
} from './services/studyService';

/** Cria uma sessão de estudo e abre o primeiro exercício. */
export function useStartStudy() {
  const router = useRouter();
  const { t } = useTranslation();
  const [starting, setStarting] = useState(false);

  /** Retorna false quando não havia palavras para estudar. */
  const start = useCallback(
    async (body: CreateStudySessionBody): Promise<boolean> => {
      try {
        setStarting(true);

        const session = await createStudySession(body);

        if (!session.firstExercise) {
          Alert.alert(
            t('studyConfig.startSession.noVocabTitle'),
            t('studyConfig.startSession.noVocabMessage')
          );
          return false;
        }

        await cacheInitialStudyExercise(session.sessionId, session.firstExercise);

        router.push({
          pathname: '/study/exercise',
          params: { sessionId: session.sessionId },
        });
      } catch (err: any) {
        console.error('[useStartStudy] error:', err?.response?.data ?? err?.message ?? err);

        const key = err?.response?.data?.error === 'LIST_NOT_FOUND' ? 'listNotFound' : 'genericError';
        Alert.alert(
          t(`studyConfig.startSession.${key}Title`),
          t(`studyConfig.startSession.${key}Message`)
        );
      } finally {
        setStarting(false);
      }

      return true;
    },
    [router, t]
  );

  return { start, starting };
}
