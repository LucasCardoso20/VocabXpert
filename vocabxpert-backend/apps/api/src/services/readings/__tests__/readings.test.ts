import { ENGLISH_TEXTS } from "../englishTexts.js";
import { leastCoveredInterest, readingInterests, readingSubjects } from "../interests.js";
import { segmentText } from "../segmentText.js";
import { shuffleOptions } from "../shuffleOptions.js";

describe("textos iniciais de inglês", () => {
  it("tem um texto por interesse do app em cada nível, sem repetir ids", () => {
    const interests = readingInterests([]);
    const shelves = ENGLISH_TEXTS.map(({ interest, level }) => `${interest}/${level}`).sort();
    const expected = interests
      .flatMap((i) => ["BEGINNER", "INTERMEDIATE", "ADVANCED"].map((level) => `${i}/${level}`))
      .sort();

    expect(shelves).toEqual(expected);
    expect(new Set(ENGLISH_TEXTS.map(({ id }) => id)).size).toBe(ENGLISH_TEXTS.length);
  });

  it("tem opções diferentes em cada pergunta", () => {
    for (const { questions } of ENGLISH_TEXTS) {
      expect(questions.length).toBeGreaterThanOrEqual(3);
      for (const { options } of questions) expect(new Set(options).size).toBe(options.length);
    }
  });
});

describe("segmentText", () => {
  const join = (text: string, language: string) =>
    segmentText(text, language).flatMap((s) => s.tokens.map((t) => t.text)).join("");
  const words = (text: string, language: string) =>
    segmentText(text, language).flatMap((s) => s.tokens.filter((t) => t.isWord).map((t) => t.text));

  it("separa palavras e frases sem perder nenhum caractere", () => {
    const text = 'She doesn\'t know. "One more?" asks Ben, at 10.';
    expect(join(text, "en")).toBe(text);
    expect(words(text, "en")).toEqual(["She", "doesn't", "know", "One", "more", "asks", "Ben", "at"]);
    expect(segmentText(text, "en")[0].text).toBe("She doesn't know.");
  });

  it("separa palavras em idiomas sem espaços", () => {
    const text = "私は毎日本を読みます。";
    expect(join(text, "ja")).toBe(text);
    expect(words(text, "ja")).toContain("毎日");
  });
});

it("shuffleOptions acompanha a opção correta", () => {
  for (let i = 0; i < 20; i++) {
    const { options, correctIndex } = shuffleOptions({ question: "?", options: ["a", "b", "c"] });
    expect(options[correctIndex]).toBe("a");
    expect([...options].sort()).toEqual(["a", "b", "c"]);
  }
});

it("leastCoveredInterest escolhe o interesse com menos textos", () => {
  const texts = [{ interest: "music" }, { interest: "music" }, { interest: "books" }];
  expect(leastCoveredInterest(["music", "books"], texts)).toBe("books");
  expect(leastCoveredInterest(["music", "xadrez", "books"], texts)).toBe("xadrez");
});

describe("assuntos do objetivo", () => {
  it("vêm antes dos interesses, sem repetir", () => {
    expect(readingSubjects(["Entrevistas de emprego", "work"], ["music", "work"])).toEqual([
      "entrevistas de emprego",
      "work",
      "music",
    ]);
  });
});
