import apiClient from '../../../api/client';
import { getListName } from '../../../i18n/listName';
import { appStorage } from '../../../storage/appStorage';
import { fetchProgressOverview } from '../../progress/services/progressService';
import type { Word, WordList, WordsData } from '../types';

const RECENT_WORDS = 10;

type ApiList = { id: string; name: string; isDefault: boolean };

type ApiVocab = {
  id: string;
  word: string;
  translation: string | null;
  createdAt: string;
  learnedAt?: string | null;
};

/** Listas do idioma ativo com as palavras de cada uma. */
export async function fetchWords(): Promise<WordsData> {
  const userId = await appStorage.getItem('x-user-id');
  if (!userId) throw new Error('USER_ID_NOT_FOUND');

  const headers = { 'x-user-id': userId };
  const [{ data }, overview] = await Promise.all([
    apiClient.get<{ items?: ApiList[] }>('/lists', { headers }),
    fetchProgressOverview().catch(() => null),
  ]);
  const apiLists = data?.items ?? [];

  const responses = await Promise.allSettled(
    apiLists.map((list) =>
      apiClient.get<{ items?: ApiVocab[] }>(`/lists/${list.id}/vocabs`, { headers })
    )
  );

  const lists: WordList[] = [];
  const entries: { word: Word; createdAt: string; learned: boolean }[] = [];

  apiLists.forEach((list, index) => {
    const response = responses[index];
    const vocabs = response.status === 'fulfilled' ? (response.value.data?.items ?? []) : [];
    const title = getListName(list);

    lists.push({
      id: list.id,
      title,
      count: vocabs.length,
      learned: vocabs.filter(({ learnedAt }) => learnedAt).length,
    });
    vocabs.forEach(({ id, word, translation, createdAt, learnedAt }) =>
      entries.push({
        word: { id, word, translation, listTitle: title },
        createdAt,
        learned: Boolean(learnedAt),
      })
    );
  });

  return {
    lists,
    words: entries.map(({ word }) => word),
    recent: entries
      .filter(({ learned }) => !learned)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, RECENT_WORDS)
      .map(({ word }) => word),
    dueNow: overview?.summary.dueNow ?? null,
    incomplete: responses.some(({ status }) => status === 'rejected'),
  };
}
