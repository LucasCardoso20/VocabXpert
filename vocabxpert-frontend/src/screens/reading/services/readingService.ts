import apiClient from '../../../api/client';
import type { ListItem } from '../../vocab/services/createVocabService';

export type ReadingLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export type ReadingSummary = {
  id: string;
  title: string;
  interest: string;
  level: ReadingLevel;
  preview: string;
};

export type ReadingSentence = {
  text: string;
  tokens: { text: string; isWord: boolean }[];
};

export type ReadingQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
};

export type Reading = {
  id: string;
  title: string;
  interest: string;
  level: ReadingLevel;
  speechLocale: string;
  /** Cada parágrafo é uma lista de frases. */
  paragraphs: ReadingSentence[][];
  questions: ReadingQuestion[];
};

export type WordExplanation = {
  /** Forma de dicionário, que é a que vai para a lista. */
  word: string;
  translation: string;
  examples: string[];
  savedIn: ListItem[];
};

export async function fetchReadings() {
  const { data } = await apiClient.get<{ interests: string[]; items: ReadingSummary[] }>(
    '/readings'
  );
  return data;
}

/** Cria um texto com a IA. Sem interesse, o servidor escolhe o que tem menos textos. */
export async function createReading(interest?: string): Promise<ReadingSummary> {
  const { data } = await apiClient.post<ReadingSummary>(
    '/readings',
    { interest },
    // O servidor tenta por até 50 segundos.
    { timeout: 60000 }
  );
  return data;
}

export async function fetchReading(readingId: string): Promise<Reading> {
  const { data } = await apiClient.get<Reading>(`/readings/${encodeURIComponent(readingId)}`);
  return data;
}

export async function explainWord(word: string, sentence: string): Promise<WordExplanation> {
  const { data } = await apiClient.post<WordExplanation>(
    '/readings/explain-word',
    { word, sentence },
    { timeout: 20000 }
  );
  return data;
}
