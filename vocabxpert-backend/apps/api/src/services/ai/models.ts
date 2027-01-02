import type { GenerationConfig } from "@google/generative-ai";

/**
 * Modelos do Gemini usados em todo o app. Ficam no código, e não no .env, para
 * que uma troca valha ao mesmo tempo no computador e no Render.
 * https://ai.google.dev/gemini-api/docs/models
 */
export const MAIN_MODEL = "gemini-3.5-flash-lite";

/** Segunda tentativa, quando o principal está sobrecarregado ou sem cota. */
export const FALLBACK_MODEL = "gemini-3.8-flash";

/**
 * O reserva pensa antes de responder, e no nível padrão passaria do tempo limite.
 * O SDK repassa thinkingConfig à API, mas os tipos dele ainda não têm este campo.
 */
export function generationConfigFor(model: string, config: GenerationConfig = {}) {
  return (
    model === FALLBACK_MODEL ? { ...config, thinkingConfig: { thinkingLevel: "low" } } : config
  ) as GenerationConfig;
}
