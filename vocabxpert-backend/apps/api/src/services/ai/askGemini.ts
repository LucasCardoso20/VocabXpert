import { GoogleGenerativeAI, GoogleGenerativeAIFetchError } from "@google/generative-ai";
import { FALLBACK_MODEL, generationConfigFor, MAIN_MODEL } from "./models.js";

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

/**
 * Envia o prompt à IA e devolve o JSON já validado por `parse`.
 * Se a primeira tentativa falhar, faz mais uma, com o modelo reserva.
 * `timeoutMs` vale para as duas tentativas juntas.
 */
export async function askGeminiForJson<T>(
  prompt: string,
  parse: (value: unknown) => T,
  timeoutMs = 18000
): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new AiError("KEY", MAIN_MODEL, "GEMINI_API_KEY não definida");

  const genAI = new GoogleGenerativeAI(apiKey);
  const deadline = Date.now() + timeoutMs;

  const attempt = async (model: string, ms: number) => {
    try {
      const result = await withTimeout(
        genAI.getGenerativeModel({ model }).generateContent({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          // Sem isto, aspas dentro de um diálogo podem chegar sem escape e quebrar o JSON.
          generationConfig: generationConfigFor(model, { responseMimeType: "application/json" }),
        }),
        ms
      );
      return parseJson(result.response.text(), parse);
    } catch (error) {
      throw new AiError(classify(error), model, error);
    }
  };

  try {
    return await attempt(MAIN_MODEL, timeoutMs * 0.6);
  } catch (error) {
    console.warn(`Gemini falhou: ${(error as AiError).message}`);
    if ((error as AiError).reason === "KEY") throw error;

    return await attempt(FALLBACK_MODEL, deadline - Date.now());
  }
}
