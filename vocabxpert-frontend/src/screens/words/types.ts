export type WordList = {
  id: string;
  title: string;
  count: number;
  /** Quantas já foram marcadas como aprendidas. */
  learned: number;
};

/** Palavra de qualquer lista do idioma ativo. */
export type Word = {
  id: string;
  word: string;
  translation: string | null;
  listTitle: string;
};

export type WordsData = {
  lists: WordList[];
  /** Todas as palavras, para a busca. */
  words: Word[];
  /** As últimas adicionadas que ainda estão em estudo. */
  recent: Word[];
  /** Palavras vencidas, somando todas as listas; null se não deu para saber. */
  dueNow: number | null;
  /** Verdadeiro quando as palavras de alguma lista não carregaram. */
  incomplete: boolean;
};
