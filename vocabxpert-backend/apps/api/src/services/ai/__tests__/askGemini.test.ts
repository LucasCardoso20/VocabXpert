import { askGeminiForJson } from "../askGemini.js";
import { FALLBACK_MODEL, MAIN_MODEL } from "../models.js";

const realFetch = globalThis.fetch;
let models: string[];
let configs: any[];

function mockAi(...answers: (Response | string)[]) {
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

  it.each([404, 429, 503])("usa o modelo reserva quando o principal responde %i", async (status) => {
    mockAi(failure(status), '{"ok":true}');
    expect(await ask()).toEqual({ ok: true });
    expect(models).toEqual([MAIN_MODEL, FALLBACK_MODEL]);
    expect(configs).toEqual([
      { responseMimeType: "application/json" },
      { responseMimeType: "application/json", thinkingConfig: { thinkingLevel: "low" } },
    ]);
  });

  it("tenta de novo quando a resposta vem fora do formato", async () => {
    mockAi('{"ok":"aspas "soltas""}', '{"ok":true}');
    expect(await ask()).toEqual({ ok: true });
  });

  it("não insiste quando a chave é recusada", async () => {
    mockAi(failure(400, "API key not valid"));
    await expect(ask()).rejects.toMatchObject({ reason: "KEY" });
    expect(models).toHaveLength(1);
  });

  it("informa o motivo da última falha", async () => {
    mockAi(failure(503), failure(429));
    await expect(ask()).rejects.toMatchObject({ reason: "QUOTA", model: FALLBACK_MODEL });
  });
});
