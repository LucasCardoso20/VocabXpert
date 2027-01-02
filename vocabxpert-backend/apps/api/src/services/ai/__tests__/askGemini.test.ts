import { askGeminiForJson } from "../askGemini.js";
import { MODELS } from "../models.js";

const realFetch = globalThis.fetch;
let models: string[];
let configs: any[];

function mockAi(...answers: (Response | string | Promise<Response>)[]) {
  models = [];
  configs = [];
  globalThis.fetch = (async (url: unknown, init: { body: string }) => {
    configs.push(JSON.parse(init.body).generationConfig);
    models.push(/models\/([^:]+)/.exec(String(url))![1]);
    const answer = answers.shift()!;
    return typeof answer === "string"
      ? Response.json({ candidates: [{ content: { parts: [{ text: answer }] } }] })
      : answer;
  }) as unknown as typeof fetch;
}

const failure = (status: number, message = "falha") =>
  Response.json({ error: { message } }, { status });
const ask = () =>
  askGeminiForJson("?", (value) => {
    if (!(value as any).ok) throw new Error("formato");
    return value;
  });

describe("askGeminiForJson", () => {
  beforeEach(() => {
    process.env.GEMINI_API_KEY = "teste";
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it.each([404, 429, 503])("passa por todos os modelos quando eles respondem %i", async (status) => {
    mockAi(failure(status), failure(status), '{"ok":true}');
    expect(await ask()).toEqual({ ok: true });
    expect(models).toEqual(MODELS);
    expect(configs).toEqual([
      { responseMimeType: "application/json" },
      { responseMimeType: "application/json" },
      { responseMimeType: "application/json", thinkingConfig: { thinkingLevel: "low" } },
    ]);
  });

  it("tenta de novo quando a resposta vem fora do formato", async () => {
    mockAi('{"ok":"aspas "soltas""}', '{"ok":true}');
    expect(await ask()).toEqual({ ok: true });
  });

  it("chama o próximo modelo quando o principal demora, e fica com quem responder", async () => {
    mockAi(new Promise<Response>(() => {}), '{"ok":true}');
    const result = askGeminiForJson("?", (value) => value, { timeoutMs: 1000, hedgeMs: 20 });
    expect(await result).toEqual({ ok: true });
    expect(models).toHaveLength(2);
  });

  it("não insiste quando a chave é recusada", async () => {
    mockAi(failure(400, "API key not valid"));
    await expect(ask()).rejects.toMatchObject({ reason: "KEY" });
    expect(models).toHaveLength(1);
  });

  it("informa o motivo da falha do modelo principal", async () => {
    mockAi(failure(503), failure(429), failure(404));
    await expect(ask()).rejects.toMatchObject({ reason: "OVERLOADED", model: MODELS[0] });
  });
});
