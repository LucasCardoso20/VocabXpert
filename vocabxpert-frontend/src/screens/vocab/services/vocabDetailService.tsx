import { appStorage } from '../../../storage/appStorage';
import apiClient from '../../../api/client';
import { syncWordReminders } from '../../../services/reminders/wordReminders';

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
  /** Data em que foi marcada como aprendida; null enquanto está em estudo. */
  learnedAt: string | null;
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

/** Aprendida, a palavra sai das revisões, dos exercícios e dos lembretes. */
export async function setVocabLearned(vocabId: string, learned: boolean): Promise<VocabDetail> {
  const { data } = await apiClient.patch<VocabDetail>(`/vocabs/${vocabId}`, { learned });
  // Os lembretes ficam agendados no celular por um mês: sem isto, ela ainda apareceria neles.
  void syncWordReminders();
  return data;
}

export async function deleteVocab(vocabId: string): Promise<void> {
  await apiClient.delete(`/vocabs/${vocabId}`);
}

export async function createNote(vocabId: string, text: string): Promise<VocabNote> {
  const { data } = await apiClient.post<VocabNote>(`/vocabs/${vocabId}/notes`, { text });
  return data;
}

export async function updateNote(vocabId: string, noteId: string, text: string): Promise<VocabNote> {
  const { data } = await apiClient.patch<VocabNote>(`/vocabs/${vocabId}/notes/${noteId}`, { text });
  return data;
}

export async function deleteNote(vocabId: string, noteId: string): Promise<void> {
  await apiClient.delete(`/vocabs/${vocabId}/notes/${noteId}`);
}
