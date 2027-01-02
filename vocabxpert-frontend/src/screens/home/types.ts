export type VocabCard = {
  id: string;
  word: string;
  translation: string;
};

export type VocabList = {
  id: string;
  title: string;
  count: number;
};

/** Palavra de qualquer lista do idioma ativo, usada na busca. */
export type SearchableVocab = {
  id: string;
  word: string;
  translation: string | null;
  listTitle: string;
};

export type HomeData = {
  vocabs: VocabCard[];
  /** Verdadeiro quando a lista padrão tem palavras, mas todas já foram aprendidas. */
  allLearned: boolean;
  lists: VocabList[];
  searchableVocabs: SearchableVocab[];
  /** Verdadeiro quando as palavras de alguma lista não carregaram. */
  searchIncomplete: boolean;
};