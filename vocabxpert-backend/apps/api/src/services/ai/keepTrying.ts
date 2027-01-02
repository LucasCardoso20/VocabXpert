import { AiError } from "./askGemini.js";

/** A sobrecarga do Gemini costuma passar em segundos ou poucos minutos. */
const RETRY_DELAYS_MS = [5_000, 15_000, 30_000, 60_000, 120_000];

/** Repete uma tarefa em segundo plano até dar certo. Chave recusada não adianta repetir. */
export async function keepTrying<T>(task: () => Promise<T>, delays = RETRY_DELAYS_MS): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await task();
    } catch (error) {
      const canRetry = error instanceof AiError && error.reason !== "KEY";
      if (!canRetry || attempt >= delays.length) throw error;
      // unref: uma nova tentativa pendente não impede o processo de encerrar.
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]).unref());
    }
  }
}
