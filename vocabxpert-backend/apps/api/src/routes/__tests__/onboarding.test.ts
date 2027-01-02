import Fastify from "fastify";

const texts: any[] = [];
const created = { create: async () => ({ id: "x" }), update: async () => ({}), upsert: async () => ({ id: "i" }), createMany: async () => ({}) };
const tx = { user: created, userLearningLanguage: created, vocabList: created, interest: created, userInterest: created, vocab: created };

(import.meta.jest as any).unstable_mockModule("@vocabxpert/db", () => ({
  prisma: {
    $transaction: (run: any) => run(tx),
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

async function signUp(answer: (prompt: string) => Response) {
  process.env.GEMINI_API_KEY = "teste";
  globalThis.fetch = (async (_url: unknown, init: { body: string }) =>
    answer(JSON.parse(init.body).contents[0].parts[0].text)) as unknown as typeof fetch;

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
    },
  });
  await app.close();
  return res;
}

const reply = (value: unknown) =>
  Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(value) }] } }] });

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
    const answer = (prompt: string) =>
      prompt.includes("Explain every listed word")
        ? Response.json({}, { status: 403 })
        : reply(prompt.includes("reading text") ? reading : []);

    expect((await signUp(answer)).statusCode).toBe(200);
    expect(texts.map((t) => [t.interest, t.language, t.level])).toEqual(
      ["music", "travel", "books"].map((interest) => [interest, "es", "BEGINNER"])
    );

    await signUp(answer);
    expect(texts).toHaveLength(3);
  });
});
