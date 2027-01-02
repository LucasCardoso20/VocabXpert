import Fastify from "fastify";

const texts: any[] = [];
const words: any[] = [];
const languages: any[] = [];
const prompts: string[] = [];
const created = { create: async () => ({ id: "x" }), update: async () => ({}), upsert: async () => ({ id: "i" }), createMany: async () => ({}) };
const tx = { user: created, userLearningLanguage: {
  create: async ({ data }: any) => {
    languages.push(data);
    return { id: "x" };
  },
}, vocabList: created, interest: created, userInterest: created };

(import.meta.jest as any).unstable_mockModule("@vocabxpert/db", () => ({
  prisma: {
    $transaction: (run: any) => run(tx),
    vocab: {
      findMany: async () => [],
      create: async ({ data }: any) => void words.push(data.word),
    },
    user: { findUnique: async () => null },
    readingGlossary: { upsert: async () => ({}) },
    readingText: {
      findMany: async ({ where }: any) => texts.filter((t) => where.interest.in.includes(t.interest)),
      create: async ({ data }: any) => {
        texts.push(data);
        return { id: `t${texts.length}` };
      },
    },
  },
}));

const { onboardingRoutes } = await import("../onboarding.ts");

const realFetch = globalThis.fetch;
const reading = {
  title: "Un día",
  paragraphs: ["Hola."],
  questions: [1, 2, 3].map((n) => ({ question: `¿${n}?`, options: ["a", "b", "c"] })),
};

async function signUp(answer: (prompt: string) => Response, extra = {}) {
  process.env.GEMINI_API_KEY = "teste";
  globalThis.fetch = (async (_url: unknown, init: { body: string }) => {
    const prompt = JSON.parse(init.body).contents[0].parts[0].text;
    prompts.push(prompt);
    return answer(prompt);
  }) as unknown as typeof fetch;

  const app = Fastify();
  app.addHook("onRequest", async (req: any) => {
    req.account = { uid: "u", email: null, name: null };
  });
  await app.register(onboardingRoutes);
  const res = await app.inject({
    method: "POST",
    url: "/onboarding",
    payload: {
      nativeLanguage: "pt",
      targetLanguage: "es",
      level: "BEGINNER",
      interests: ["music", "travel", "books", "work"],
      ...extra,
    },
  });
  await app.close();
  return res;
}

const reply = (value: unknown) =>
  Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(value) }] } }] });

const starterWords = {
  words: ["hola", "Hola", "adiós"].map((word) => ({ word, translation: "x", examples: [word] })),
};

const answer = (prompt: string) =>
  prompt.includes("Explain every listed word")
    ? Response.json({}, { status: 403 })
    : reply(prompt.includes("reading text") ? reading : starterWords);

describe("POST /onboarding", () => {
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it("conclui o cadastro mesmo sem a IA", async () => {
    const res = await signUp(() => Response.json({}, { status: 403 }));
    expect(res.statusCode).toBe(200);
    expect(texts).toEqual([]);
  });

  it("cria textos dos primeiros interesses e não repete os que já existem", async () => {
    expect((await signUp(answer)).statusCode).toBe(200);
    expect(texts.map((t) => [t.interest, t.language, t.level])).toEqual(
      ["music", "travel", "books"].map((interest) => [interest, "es", "BEGINNER"])
    );

    await signUp(answer);
    expect(texts).toHaveLength(3);
  });

  it("usa o objetivo da conversa nas palavras e nos textos", async () => {
    texts.length = words.length = prompts.length = 0;
    const goal = { summary: "Fazer entrevistas", topics: ["entrevistas de emprego"], focus: "SPEAKING" };

    expect((await signUp(answer, { goal })).statusCode).toBe(200);
    expect(languages.at(-1)).toMatchObject({
      goal: goal.summary,
      goalTopics: goal.topics,
      focus: "SPEAKING",
    });
    expect(texts.map((t) => t.interest)).toEqual(["entrevistas de emprego", "music", "travel"]);
    expect(words).toEqual(["hola", "adiós"]);
    expect(prompts.some((p) => p.includes("first words") && p.includes(goal.summary))).toBe(true);
  });

  it("um objetivo malformado não impede o cadastro", async () => {
    const res = await signUp(answer, { goal: { summary: 1 } });
    expect(res.statusCode).toBe(200);
    expect(languages.at(-1)).not.toHaveProperty("goal");
  });
});
