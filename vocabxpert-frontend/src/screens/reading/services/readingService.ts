import apiClient from '../../../api/client';
import type { ListItem } from '../../vocab/services/createVocabService';

export type ReadingLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export type ReadingSummary = {
  id: string;
  title: string;
  interest: string;
  level: ReadingLevel;
  preview: string;
  /** A pessoa já fez os exercícios. */
  isRead: boolean;
};

export type CreationStatus = {
  /** Interesses dos textos que a IA está escrevendo agora. */
  creating: string[];
  /** Por que a IA desistiu do último texto; null se não desistiu. */
  failure: string | null;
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
  /** Null enquanto o servidor prepara os significados. */
  glossary: Glossary | null;
  /** Tradução das frases, por parágrafo; null enquanto o servidor prepara. */
  translations: SentenceTranslation[][] | null;
};

export type SentenceTranslation = Pick<WordExplanation, 'translation' | 'savedIn'>;

/** Significados por posição no texto: "parágrafo-frase-token". */
export type Glossary = Record<string, WordExplanation>;

/** O que dá para salvar numa lista. Sem exemplos, o servidor os completa depois. */
export type WordExplanation = {
  /** Forma de dicionário, que é a que vai para a lista. */
  word: string;
  translation: string;
  examples?: string[];
  savedIn: ListItem[];
};

export async function fetchReadings() {
  const { data } = await apiClient.get<CreationStatus & { interests: string[]; items: ReadingSummary[] }>(
    '/readings'
  );
  return data;
}

/**
 * Pede um texto à IA. O servidor escreve em segundo plano, e o texto aparece em
 * fetchReadings. Sem interesse, ele escolhe o que tem menos textos.
 */
export async function requestReading(interest?: string): Promise<CreationStatus> {
  const { data } = await apiClient.post<CreationStatus>('/readings', { interest });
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

/** Tradução de um trecho com várias palavras, pelo sentido que tem na frase. */
export async function translateExcerpt(
  excerpt: string,
  sentence: string
): Promise<WordExplanation> {
  const { data } = await apiClient.post<SentenceTranslation>(
    '/readings/translate',
    { excerpt, sentence },
    { timeout: 20000 }
  );
  return { ...data, word: excerpt };
}

export async function fetchGlossary(readingId: string) {
  const { data } = await apiClient.get<
    Pick<Reading, 'glossary' | 'translations'> & { preparing: boolean }
  >(
    `/readings/${encodeURIComponent(readingId)}/glossary`
  );
  return data;
}

/** Marca o texto como lido, com a nota dos exercícios. */
export async function saveReadingResult(readingId: string, score: number, total: number) {
  await apiClient.put(`/readings/${encodeURIComponent(readingId)}/result`, { score, total });
}
