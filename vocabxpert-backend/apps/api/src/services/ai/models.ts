import type { GenerationConfig } from "@google/generative-ai";

/**
 * Modelos do Gemini usados em todo o app, na ordem em que são tentados. Ficam no
 * código, e não no .env, para que uma troca valha ao mesmo tempo no computador e no Render.
 * https://ai.google.dev/gemini-api/docs/models
 *
 * O segundo também é Flash-Lite, e responde tão rápido quanto o principal. O Google
 * prevê desligá-lo em maio de 2027; depois disso ele falha na hora e vale o terceiro.
 */
export const MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash"] as const;

export const MAIN_MODEL = MODELS[0];

/**
 * O 3.8 Flash pensa antes de responder, e no nível padrão passaria do tempo limite.
 * O SDK repassa thinkingConfig à API, mas os tipos dele ainda não têm este campo.
 */
export function generationConfigFor(model: string, config: GenerationConfig = {}) {
  return (
    model === "gemini-3.8-flash" ? { ...config, thinkingConfig: { thinkingLevel: "low" } } : config
  ) as GenerationConfig;
}
