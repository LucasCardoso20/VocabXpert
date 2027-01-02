import Fastify, { type FastifyInstance } from "fastify";

let language: { id: string; language: string; level: string; goalTopics: string[] } | null;
let interests: string[];
let stored: any[];
let savedWords: any[];
let glossaries: any[];
let translations: any[];
let readTexts: any[];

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
        savedWords.filter((v) =>
          (where.wordNormalized.in ?? [where.wordNormalized]).includes(v.wordNormalized)
        ),
    },
    readingGlossary: {
      findUnique: async ({ where }: any) =>
        glossaries.find((g) => g.readingId === where.readingId_nativeLanguage.readingId) ?? null,
      upsert: async ({ create }: any) => void glossaries.push(create),
    },
    readingTranslation: {
      findUnique: async ({ where }: any) =>
        translations.find((g) => g.readingId === where.readingId_nativeLanguage.readingId) ?? null,
      upsert: async ({ create }: any) => void translations.push(create),
    },
    readText: {
      findMany: async () => readTexts,
      upsert: async ({ create }: any) => void readTexts.push(create),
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

/** Glossário simulado: cada palavra "x" significa "x!". */
function explainAll(prompt: string) {
  const line = prompt.split("\n").find((l) => l.startsWith("[{"))!;
  return {
    sentences: JSON.parse(line).map(({ id, words }: any) => ({
      id,
      words: words.map((w: string) => [w, w, `${w}!`]),
    })),
  };
}

/** Tradução simulada: cada frase entre colchetes. */
function translateAll(prompt: string) {
  const line = prompt.split("\n").find((l) => l.startsWith("[{"))!;
  return {
    sentences: JSON.parse(line).map(({ id, text }: any) => ({ id, translation: `[${text}]` })),
  };
}

describe("/readings", () => {
  const realFetch = globalThis.fetch;
  let app: FastifyInstance;
  let prompt: string;
  let aiAnswer: unknown;

  beforeEach(async () => {
    process.env.GEMINI_API_KEY = "teste";
    language = { id: "l1", language: "en", level: "BEGINNER", goalTopics: [] };
    interests = ["football", "music"];
    stored = [];
    savedWords = [];
    glossaries = [];
    translations = [];
    readTexts = [];
    prompt = "";

    globalThis.fetch = (async (_url: unknown, init: { body: string }) => {
      prompt = JSON.parse(init.body).contents[0].parts[0].text;
      const answer = prompt.includes("Explain every listed word")
        ? explainAll(prompt)
        : prompt.includes("Translate every sentence")
          ? translateAll(prompt)
          : aiAnswer;
      if (!answer) return Response.json({}, { status: 403 });
      return Response.json({
        candidates: [{ content: { parts: [{ text: JSON.stringify(answer) }] } }],
      });
    }) as unknown as typeof fetch;

    app = Fastify();
    await app.register(readingsRoutes);
  });

  afterEach(async () => {
    globalThis.fetch = realFetch;
    await app.close();
  });

  /** Espera o trabalho em segundo plano. */
  const until = async (done: () => boolean) => {
    for (let i = 0; i < 100 && !done(); i++) await new Promise((r) => setTimeout(r, 5));
    expect(done()).toBe(true);
  };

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

  it("cria o texto em segundo plano, já com os significados", async () => {
    interests = ["football", "Xadrez"];
    aiAnswer = generated;
    const res = await post("/readings", {});

    expect(res.statusCode).toBe(202);
    expect(res.json()).toEqual({ creating: ["xadrez"], failure: null });

    await until(() => glossaries.length === 1);
    const { items, creating } = await list();
    expect(creating).toEqual([]);
    expect(items[0]).toMatchObject({ title: "El tablero", interest: "xadrez", isRead: false });

    savedWords = [
      { wordNormalized: "juega", list: { id: "1", name: "Verbos", isDefault: false } },
    ];
    const detail = (await app.inject(`/readings/${items[0].id}`)).json();
    expect(detail.paragraphs[0]).toHaveLength(2);
    for (const q of detail.questions) expect(q.options[q.correctIndex]).toBe("sí");
    expect(detail.glossary["0-0-0"]).toEqual({ word: "ana", translation: "ana!", savedIn: [] });
    expect(detail.glossary["0-0-2"].savedIn).toEqual([
      { id: "1", name: "Verbos", isDefault: false },
    ]);
  });

  it("varia o interesse entre pedidos seguidos", async () => {
    interests = ["Xadrez", "Vinho"];
    aiAnswer = generated;
    await post("/readings", {});
    await post("/readings", {});
    await until(() => stored.length === 2);
    expect(stored.map((t) => t.interest).sort()).toEqual(["vinho", "xadrez"]);
  });

  it("informa a desistência e recusa um interesse de fora do perfil", async () => {
    aiAnswer = null;
    expect((await post("/readings", {})).statusCode).toBe(202);
    await new Promise((r) => setTimeout(r, 30));
    expect(await list()).toMatchObject({ creating: [], failure: "KEY" });

    expect((await post("/readings", { interest: "cooking" })).statusCode).toBe(404);
    expect(stored).toEqual([]);
  });

  it("prepara os significados de um texto inicial na primeira leitura", async () => {
    const first = (await app.inject("/readings/en-music-beginner")).json();
    expect(first.glossary).toBeNull();

    await until(() => glossaries.length === 1 && translations.length === 1);
    const sentence = first.paragraphs[0][0].text;
    savedWords = [
      { wordNormalized: sentence.toLowerCase(), list: { id: "1", name: "Frases", isDefault: false } },
    ];

    const res = (await app.inject("/readings/en-music-beginner/glossary")).json();
    expect(res.preparing).toBe(false);
    expect(res.glossary["0-0-0"].translation).toBe("every!");
    expect(res.translations.map((p: any) => p.length)).toEqual(
      first.paragraphs.map((p: any) => p.length)
    );
    expect(res.translations[0][0]).toEqual({
      translation: `[${sentence}]`,
      savedIn: [{ id: "1", name: "Frases", isDefault: false }],
    });
  });

  it("marca o texto como lido depois dos exercícios", async () => {
    const put = (payload: object) =>
      app.inject({ method: "PUT", url: "/readings/en-music-beginner/result", payload });

    expect((await put({ score: 4, total: 3 })).statusCode).toBe(400);
    expect((await put({ score: 2, total: 3 })).statusCode).toBe(200);

    const { items } = await list();
    expect(items.filter((t: any) => t.isRead).map((t: any) => t.id)).toEqual(["en-music-beginner"]);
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

  it("traduz um trecho e avisa quando a IA não responde", async () => {
    const payload = { excerpt: "give up now", sentence: "Never give up now!" };
    aiAnswer = { translation: "desistir agora" };
    expect((await post("/readings/translate", payload)).json()).toEqual({
      translation: "desistir agora",
      savedIn: [],
    });

    aiAnswer = null;
    expect((await post("/readings/translate", payload)).statusCode).toBe(502);
  });

  it("recusa quem não tem idioma ativo e um texto que não existe", async () => {
    expect((await app.inject("/readings/nada")).statusCode).toBe(404);
    language = null;
    expect((await app.inject("/readings")).statusCode).toBe(409);
  });
});
