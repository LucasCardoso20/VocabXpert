import { AiError } from "../askGemini.js";
import { parseGlossary } from "../glossary.gemini.js";
import { keepTrying } from "../keepTrying.js";

const sentences = [
  { text: "Ama la musica.", words: ["ama", "la", "musica"] },
  { text: "La banca è chiusa.", words: ["la", "banca", "è", "chiusa"] },
];

describe("parseGlossary", () => {
  it("guarda o significado por frase e ignora palavras de fora", () => {
    const value = {
      sentences: [
        { id: 1, words: [["La", "la", "a"], ["banca", "banca", "banco"], ["è", "essere", "ser"], ["chiusa", "chiuso", "fechado"]] },
        { id: 0, words: [["Ama", "amare", "amar"], ["musica", "musica", "música"], ["gatto", "gatto", "gato"]] },
      ],
    };

    expect(parseGlossary(value, sentences)).toEqual([
      { ama: { word: "amare", translation: "amar" }, musica: { word: "musica", translation: "música" } },
      {
        la: { word: "la", translation: "a" },
        banca: { word: "banca", translation: "banco" },
        è: { word: "essere", translation: "ser" },
        chiusa: { word: "chiuso", translation: "fechado" },
      },
    ]);
  });

  it("recusa uma resposta incompleta", () => {
    const value = { sentences: [{ id: 0, words: [["Ama", "amare", "amar"]] }] };
    expect(() => parseGlossary(value, sentences)).toThrow("incompleto: 1 de 7");
  });
});

describe("keepTrying", () => {
  const failing = (reason: "OVERLOADED" | "KEY", times: number) => {
    let calls = 0;
    const task = async () => {
      if (++calls <= times) throw new AiError(reason, "m", "falha");
      return calls;
    };
    return { task, calls: () => calls };
  };

  it("insiste na sobrecarga até o limite", async () => {
    expect(await keepTrying(failing("OVERLOADED", 2).task, [1, 1])).toBe(3);
    await expect(keepTrying(failing("OVERLOADED", 9).task, [1, 1])).rejects.toThrow("OVERLOADED");
  });

  it("desiste na hora se a chave for recusada", async () => {
    const { task, calls } = failing("KEY", 9);
    await expect(keepTrying(task, [1, 1])).rejects.toThrow("KEY");
    expect(calls()).toBe(1);
  });
});
