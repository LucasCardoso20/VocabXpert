import Fastify, { type FastifyInstance } from "fastify";

let language: { id: string; language: string; level: string } | null;
let interests: string[];
let stored: any[];
let savedWords: any[];

(import.meta.jest as any).unstable_mockModule("@vocabxpert/db", () => ({
  prisma: {
    user: {
      findUnique: async () => ({
        nativeLanguage: "pt",
        interests: interests.map((name) => ({ interest: { name } })),
        activeLearningLanguageId: language?.id ?? null,
        activeLearningLanguage: language,
      }),
    },
    readingText: {
      findMany: async ({ where }: any) =>
        stored.filter(
          (t) =>
            t.language === where.language &&
            t.level === where.level &&
            where.interest.in.includes(t.interest)
        ),
      findUnique: async ({ where }: any) => stored.find((t) => t.id === where.id) ?? null,
      create: async ({ data }: any) => {
        const text = { id: `t${stored.length}`, ...data };
        stored.unshift(text);
        return text;
      },
    },
    vocab: {
      findMany: async ({ where }: any) =>
        savedWords.filter((v) => v.wordNormalized === where.wordNormalized),
    },
  },
}));

const { readingsRoutes } = await import("../readings.ts");

const generated = {
  title: "El tablero",
  paragraphs: ["Ana juega al ajedrez. Gana siempre."],
  questions: ["¿Uno?", "¿Dos?", "¿Tres?"].map((question) => ({
    question,
    options: ["sí", "no", "quizás"],
  })),
};

describe("/readings", () => {
  const realFetch = globalThis.fetch;
  let app: FastifyInstance;
  let prompt: string;
  let aiAnswer: unknown;

  beforeEach(async () => {
    process.env.GEMINI_API_KEY = "teste";
    process.env.GEMINI_MODEL = "teste";
    language = { id: "l1", language: "en", level: "BEGINNER" };
    interests = ["football", "music"];
    stored = [];
    savedWords = [];
    prompt = "";

    globalThis.fetch = (async (_url: unknown, init: { body: string }) => {
      prompt = JSON.parse(init.body).contents[0].parts[0].text;
      return Response.json({
        candidates: [{ content: { parts: [{ text: JSON.stringify(aiAnswer) }] } }],
      });
    }) as unknown as typeof fetch;

    app = Fastify();
    await app.register(readingsRoutes);
  });

  afterEach(async () => {
    globalThis.fetch = realFetch;
    await app.close();
  });

  const list = async () => (await app.inject("/readings")).json();
  const post = (url: string, payload: object) => app.inject({ method: "POST", url, payload });

  it("lista só os textos do nível e dos interesses do usuário", async () => {
    expect((await list()).items.map((t: any) => t.id).sort()).toEqual([
      "en-football-beginner",
      "en-music-beginner",
    ]);

    language!.level = "ADVANCED";
    expect((await list()).items.every((t: any) => t.level === "ADVANCED")).toBe(true);

    interests = [];
    expect((await list()).items).toHaveLength(15);
  });

  it("cria um texto do interesse com menos textos e o mostra primeiro", async () => {
    interests = ["football", "Xadrez"];
    aiAnswer = generated;
    const res = await post("/readings", {});

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ title: "El tablero", interest: "xadrez" });
    expect(prompt).toContain('"xadrez"');
    expect((await list()).items[0].title).toBe("El tablero");

    const detail = (await app.inject(`/readings/${res.json().id}`)).json();
    expect(detail.paragraphs[0]).toHaveLength(2);
    for (const q of detail.questions) expect(q.options[q.correctIndex]).toBe("sí");
  });

  it("não salva um texto malformado nem um interesse de fora do perfil", async () => {
    aiAnswer = { ...generated, questions: [] };
    const failed = await post("/readings", {});
    expect(failed.statusCode).toBe(502);
    expect(failed.json()).toMatchObject({ error: "AI_UNAVAILABLE", reason: "FORMAT" });
    expect((await post("/readings", { interest: "cooking" })).statusCode).toBe(404);
    expect(stored).toEqual([]);
  });

  it("explica a palavra pela frase e avisa se ela já foi salva", async () => {
    aiAnswer = { word: "give up", translation: "desistir", examples: ["a", "b", "c"] };
    savedWords = [
      { wordNormalized: "give up", list: { id: "1", name: "Verbos", isDefault: false } },
    ];
    const res = await post("/readings/explain-word", { word: "give", sentence: "Never give up!" });

    expect(res.json()).toEqual({
      word: "give up",
      translation: "desistir",
      examples: ["Never give up!", "a", "b"],
      savedIn: [{ id: "1", name: "Verbos", isDefault: false }],
    });
  });

  it("recusa quem não tem idioma ativo e um texto que não existe", async () => {
    expect((await app.inject("/readings/nada")).statusCode).toBe(404);
    language = null;
    expect((await app.inject("/readings")).statusCode).toBe(409);
  });
});
