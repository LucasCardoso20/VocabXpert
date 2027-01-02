import type { Word, WordList } from './types';

export type SearchResult = {
  query: string;
  vocabs: Word[];
  lists: WordList[];
};

/** Ignora maiúsculas, acentos e espaços repetidos: "cafe" encontra "Café". */
function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/** Menor vem primeiro; null quando a palavra não corresponde à busca. */
function rankWord(vocab: Word, q: string): number | null {
  const word = normalize(vocab.word);

  if (word === q) return 0;
  if (word.startsWith(q)) return 1;
  if (word.includes(q)) return 2;
  if (vocab.translation && normalize(vocab.translation).includes(q)) return 3;

  return null;
}

/** Busca nas palavras, traduções e nomes de lista. Retorna null sem texto para buscar. */
export function searchWords(
  query: string,
  vocabs: Word[],
  lists: WordList[]
): SearchResult | null {
  const q = normalize(query);
  if (!q) return null;

  const ranked: { vocab: Word; rank: number }[] = [];
  for (const vocab of vocabs) {
    const rank = rankWord(vocab, q);
    if (rank !== null) ranked.push({ vocab, rank });
  }
  ranked.sort((a, b) => a.rank - b.rank);

  return {
    query: query.trim(),
    vocabs: ranked.map(({ vocab }) => vocab),
    lists: lists.filter((list) => normalize(list.title).includes(q)),
  };
}
