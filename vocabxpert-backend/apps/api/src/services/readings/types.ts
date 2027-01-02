export type ReadingQuestion = {
  question: string;
  /** A primeira opção é a correta. */
  options: string[];
};

export type ReadingText = {
  id: string;
  language: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  interest: string;
  title: string;
  paragraphs: string[];
  questions: ReadingQuestion[];
};
