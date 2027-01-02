import { GoogleGenerativeAI, GoogleGenerativeAIFetchError } from "@google/generative-ai";
import { generationConfigFor, MAIN_MODEL, MODELS } from "./models.js";

export type AiFailure = "KEY" | "MODEL" | "QUOTA" | "OVERLOADED" | "TIMEOUT" | "FORMAT" | "OTHER";

export class AiError extends Error {
  constructor(
    public readonly reason: AiFailure,
    public readonly model: string,
    cause: unknown
  ) {
    super(`${reason} (${model}): ${cause instanceof Error ? cause.message : String(cause)}`, {
      cause,
    });
    this.name = "AiError";
  }
}

class TimeoutError extends Error {}
class FormatError extends Error {}

function classify(error: unknown): AiFailure {
  if (error instanceof TimeoutError) return "TIMEOUT";
  if (error instanceof FormatError) return "FORMAT";

  if (error instanceof GoogleGenerativeAIFetchError) {
    const { status = 0, message } = error;
    if (status === 401 || status === 403 || /api key/i.test(message)) return "KEY";
    if (status === 404) return "MODEL";
    if (status === 429) return "QUOTA";
    if (status >= 500) return "OVERLOADED";
  }

  return "OTHER";
}

async function withTimeout<T>(p: Promise<T>, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, rej) => {
    timer = setTimeout(() => rej(new TimeoutError(`sem resposta em ${ms} ms`)), ms);
  });

  return await Promise.race([p, timeout]).finally(() => clearTimeout(timer));
}

function parseJson<T>(text: string, parse: (value: unknown) => T): T {
  try {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    return parse(JSON.parse(text.slice(start, end + 1)));
  } catch (error) {
    throw new FormatError(error instanceof Error ? error.message : String(error));
  }
}

type AskOptions = {
  /** Tempo máximo, somando todos os modelos. */
  timeoutMs?: number;
  /** Sem resposta neste tempo, chama também o próximo modelo, sem desistir do anterior. */
  hedgeMs?: number;
};

/**
 * Envia o prompt à IA e devolve o JSON já validado por `parse`.
 * Quando um modelo falha ou demora, chama o próximo. Vale a primeira resposta boa.
 * Se todos falharem, lança o erro do primeiro, que é o modelo principal.
 */
export function askGeminiForJson<T>(
  prompt: string,
  parse: (value: unknown) => T,
  { timeoutMs = 12000, hedgeMs = 3000 }: AskOptions = {}
): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return Promise.reject(new AiError("KEY", MAIN_MODEL, "GEMINI_API_KEY não definida"));
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const deadline = Date.now() + timeoutMs;

  const attempt = async (model: string) => {
    try {
      const result = await withTimeout(
        genAI.getGenerativeModel({ model }).generateContent({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          // Sem isto, aspas dentro de um diálogo podem chegar sem escape e quebrar o JSON.
          generationConfig: generationConfigFor(model, { responseMimeType: "application/json" }),
        }),
        deadline - Date.now()
      );
      return parseJson(result.response.text(), parse);
    } catch (error) {
      throw new AiError(classify(error), model, error);
    }
  };

  return new Promise<T>((resolve, reject) => {
    let started = 0;
    let running = 0;
    let settled = false;
    let hedge: ReturnType<typeof setTimeout> | undefined;
    let mainError: AiError | undefined;

    const settle = (action: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(hedge);
      action();
    };

    const startNext = () => {
      clearTimeout(hedge);
      if (settled || started === MODELS.length) return;

      const model = MODELS[started++];
      running++;
      hedge = setTimeout(startNext, hedgeMs);

      attempt(model).then(
        (value) => settle(() => resolve(value)),
        (error: AiError) => {
          running--;
          if (settled) return;

          console.warn(`Gemini falhou: ${error.message}`);
          if (model === MAIN_MODEL) mainError = error;

          if (error.reason === "KEY") settle(() => reject(error));
          else if (started < MODELS.length && Date.now() < deadline) startNext();
          else if (running === 0) settle(() => reject(mainError ?? error));
        }
      );
    };

    startNext();
  });
}
