import Fastify, { type FastifyInstance } from "fastify";

let activeLearningLanguage: { id: string; language: string; level: string } | null;

// Os tipos do Jest ainda não incluem esta função, que é a versão ESM de jest.mock.
(import.meta.jest as any).unstable_mockModule("@vocabxpert/db", () => ({
  prisma: {
    user: {
      findUnique: async () => ({
        nativeLanguage: "pt",
        activeLearningLanguageId: activeLearningLanguage?.id ?? null,
        activeLearningLanguage,
      }),
    },
  },
}));

const { vocabsRoutes } = await import("../vocabs.ts");

const option = (word: string, hint = "") => ({
  word,
  hint,
  examples: ["a", "b", "c"].map((letter) => `${letter} ${word}`),
});

describe("POST /vocabs/preview-from-translation", () => {
  const realFetch = globalThis.fetch;
  let app: FastifyInstance;
  let prompt: string;
  let aiAnswer: unknown;

  beforeEach(async () => {
    process.env.GEMINI_API_KEY = "teste";
    process.env.GEMINI_MODEL = "teste";
    activeLearningLanguage = { id: "l1", language: "en", level: "BEGINNER" };
    prompt = "";

    globalThis.fetch = (async (_url: unknown, init: { body: string }) => {
      prompt = JSON.parse(init.body).contents[0].parts[0].text;
      const text = "```json\n" + JSON.stringify(aiAnswer) + "\n```";
      return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
    }) as unknown as typeof fetch;

    app = Fastify();
    await app.register(vocabsRoutes);
  });

  afterEach(async () => {
    globalThis.fetch = realFetch;
    await app.close();
  });

  const send = (payload: object) =>
    app.inject({ method: "POST", url: "/vocabs/preview-from-translation", payload });

  it("devolve uma opção por significado, do idioma nativo para o aprendido", async () => {
    aiAnswer = { options: [option("bank", "instituição"), option("bench", "assento")] };
    const res = await send({ translation: " banco " });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual(aiAnswer);
    expect(prompt).toContain('Term in Brazilian Portuguese: "banco"');
    expect(prompt).toContain("how to say something in English");
  });

  it("descarta opções repetidas ou malformadas", async () => {
    aiAnswer = { options: [option("bank"), option("Bank"), { word: "bench" }] };
    expect((await send({ translation: "banco" })).json().options).toEqual([option("bank")]);
  });

  it("aceita que a IA não encontre nada, mas não uma resposta inválida", async () => {
    aiAnswer = { options: [] };
    expect((await send({ translation: "xyzxyz" })).json()).toEqual({ options: [] });

    aiAnswer = { options: [{ word: "" }] };
    expect((await send({ translation: "banco" })).statusCode).toBe(500);
  });

  it("recusa texto vazio e usuário sem idioma ativo", async () => {
    expect((await send({ translation: "  " })).statusCode).toBe(400);

    activeLearningLanguage = null;
    expect((await send({ translation: "banco" })).statusCode).toBe(409);
  });
});
