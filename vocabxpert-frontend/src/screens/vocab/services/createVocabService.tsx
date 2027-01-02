import { appStorage } from '../../../storage/appStorage';
import apiClient from '../../../api/client';

export type ListItem = {
  id: string;
  name: string;
  isDefault: boolean;
};

type GetListsResponse = {
  items: ListItem[];
};

export async function fetchUserLists(): Promise<ListItem[]> {
  const userId = await appStorage.getItem('x-user-id');
  if (!userId) throw new Error('USER_ID_NOT_FOUND');

  const { data } = await apiClient.get<GetListsResponse>('/lists', {
    headers: { 'x-user-id': userId },
  });

  return data?.items ?? [];
}

export async function createList(name: string): Promise<ListItem> {
  const userId = await appStorage.getItem('x-user-id');
  if (!userId) throw new Error('USER_ID_NOT_FOUND');

  const { data } = await apiClient.post(
    '/lists',
    { name: name.trim() },
    { headers: { 'x-user-id': userId } }
  );

  return data as ListItem; // { id, name, isDefault }
}

export async function previewVocab(word: string): Promise<{ translation: string; examples: string[] }> {
  const userId = await appStorage.getItem('x-user-id');
  if (!userId) throw new Error('USER_ID_NOT_FOUND');

  const { data } = await apiClient.post(
    '/vocabs/preview',
    { word: word.trim() },
    {
      headers: { 'x-user-id': userId },
      timeout: 20000,
    }
  );

  return {
    translation: data?.translation ?? '',
    examples: Array.isArray(data?.examples) ? data.examples : [],
  };
}

export type WordOption = {
  word: string;
  /** Poucas palavras que diferenciam este significado dos outros. */
  hint: string;
  examples: string[];
};

/** Caminho inverso de previewVocab: do idioma nativo para a palavra a aprender. */
export async function previewFromTranslation(translation: string): Promise<WordOption[]> {
  const { data } = await apiClient.post<{ options: WordOption[] }>(
    '/vocabs/preview-from-translation',
    { translation: translation.trim() },
    { timeout: 20000 }
  );

  return data.options;
}

export async function createVocab(params: {
  listId: string;
  word: string;
  translation?: string;
  examples?: string[];
  /** Frase em que a palavra apareceu. Sem exemplos, o servidor os cria a partir dela. */
  sentence?: string;
}) {
  const userId = await appStorage.getItem('x-user-id');
  if (!userId) throw new Error('USER_ID_NOT_FOUND');

  const payload = {
    listId: params.listId,
    word: params.word.trim(),
    translation: params.translation?.trim() || undefined,
    // backend: prioriza manualExamples se vierem preenchidos
    examples: (params.examples ?? []).map((t) => t.trim()).filter(Boolean).slice(0, 5),
    sentence: params.sentence,
  };

  const { data } = await apiClient.post('/vocabs', payload, {
    headers: { 'x-user-id': userId },
    timeout: 25000,
  });

  return data;
}