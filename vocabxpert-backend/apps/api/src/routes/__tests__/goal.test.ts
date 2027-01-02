import Fastify from "fastify";

const saved: any[] = [];
const createdTexts: any[] = [];

(import.meta.jest as any).unstable_mockModule("@vocabxpert/db", () => ({
  prisma: {
    userLearningLanguage: {
      findFirst: async ({ where }: any) =>
        where.id === "l1" && where.userId === "u1"
          ? { id: "l1", language: "en", level: "BEGINNER", user: { nativeLanguage: "pt" } }
          : null,
      update: async ({ data }: any) => void saved.push(data),
    },
    readingGlossary: { upsert: async () => ({}) },
    readingText: {
      findMany: async () => [],
      create: async ({ data }: any) => {
        createdTexts.push(data);
        return { id: "t1" };
      },
    },
  },
}));

const { goalRoutes } = await import("../goal.ts");

const realFetch = globalThis.fetch;
const prompts: string[] = [];
const plan = { summary: "Fazer entrevistas", topics: ["entrevistas de emprego", "work"], focus: "SPEAKING" };
const turn = { reply: "Que legal! Quando é?", suggestions: ["Este mês", "x".repeat(80)], done: false, plan };

function gemini(answer: unknown, status = 200) {
  process.env.GEMINI_API_KEY = "teste";
  prompts.length = 0;
  globalThis.fetch = (async (_url: unknown, init: { body: string }) => {
    prompts.push(JSON.parse(init.body).contents[0].parts[0].text);
    return Response.json(
      { candidates: [{ content: { parts: [{ text: JSON.stringify(answer) }] } }] },
      { status }
    );
  }) as unknown as typeof fetch;
}

async function call(method: "POST" | "PUT", url: string, payload: object) {
  const app = Fastify();
  app.addHook("onRequest", async (req: any) => void (req.userId = "u1"));
  await app.register(goalRoutes);
  const res = await app.inject({ method, url, payload });
  await app.close();
  return res;
}

const chat = (...answers: string[]) =>
  call("POST", "/goal-chat", {
    nativeLanguage: "pt",
    targetLanguage: "en",
    level: "BEGINNER",
    messages: answers.flatMap((text) => [
      { from: "vox", text: "Por quê?" },
      { from: "user", text },
    ]),
  });

describe("conversa sobre o objetivo", () => {
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it("responde, e descarta sugestões longas demais para um botão", async () => {
    gemini(turn);
    const res = await chat("trabalho");
    expect(res.json()).toEqual({ ...turn, suggestions: ["Este mês"] });
  });

  it("conclui na terceira resposta mesmo que a IA queira continuar", async () => {
    gemini(turn);
    expect((await chat("a", "b", "c")).json()).toMatchObject({ done: true, suggestions: [] });
  });

  it("não envia contatos à IA", async () => {
    gemini(turn);
    await chat("sou ana@mail.com, +55 (11) 98765-4321, CPF 123.456.789-00, e tenho 3 meses até 2027");
    expect(prompts[0]).not.toMatch(/ana@|98765|456/);
    expect(prompts[0]).toContain("tenho 3 meses até 2027");
  });

  it("avisa quando a IA está sobrecarregada", async () => {
    gemini({}, 503);
    const res = await chat("trabalho");
    expect([res.statusCode, res.json().reason]).toEqual([502, "OVERLOADED"]);
  });

  it("salva o objetivo e cria os textos dele", async () => {
    gemini({
      title: "T",
      paragraphs: ["Hi."],
      questions: [1, 2, 3].map((n) => ({ question: `${n}?`, options: ["a", "b", "c"] })),
    });
    expect((await call("PUT", "/profile/languages/l1/goal", plan)).statusCode).toBe(200);
    expect(saved).toEqual([{ goal: plan.summary, goalTopics: plan.topics, focus: "SPEAKING" }]);

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(createdTexts.map((text) => text.interest)).toEqual(plan.topics);
  });

  it("não altera o idioma de outra pessoa", async () => {
    expect((await call("PUT", "/profile/languages/l2/goal", plan)).statusCode).toBe(404);
  });
});
