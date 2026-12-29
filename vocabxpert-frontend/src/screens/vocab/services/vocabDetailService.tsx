import { appStorage } from '../../../storage/appStorage';
import apiClient from '../../../api/client';

export type VocabExample = {
  id: string;
  text: string;
};

export type VocabNote = {
  id: string;
  text: string;
  createdAt?: string;
  updatedAt?: string;
};

export type VocabDetail = {
  id: string;
  word: string;
  wordNormalized?: string;
  translation: string | null;
  listId: string;
  examples: VocabExample[];
  notes: VocabNote[];
};

export async function fetchVocabDetail(vocabId: string): Promise<VocabDetail> {
  const userId = await appStorage.getItem('x-user-id');
  if (!userId) throw new Error('USER_ID_NOT_FOUND');

  const { data } = await apiClient.get(`/vocabs/${vocabId}`, {
    headers: { 'x-user-id': userId },
    timeout: 20000,
  });

  // Ajuste fino caso o backend embrulhe em { ok: true, ... }
  return data as VocabDetail;
}

export type UpdateVocabPayload = {
  listId: string;
  word: string;
  translation: string | null;
  examples: string[];
};

export async function updateVocab(vocabId: string, payload: UpdateVocabPayload): Promise<VocabDetail> {
  const { data } = await apiClient.patch<VocabDetail>(`/vocabs/${vocabId}`, payload);
  return data;
}

export async function deleteVocab(vocabId: string): Promise<void> {
  await apiClient.delete(`/vocabs/${vocabId}`);
}
