/**
 * Modelos do Gemini usados em todo o app. Ficam no código, e não no .env, para
 * que uma troca valha ao mesmo tempo no computador e no Render.
 * https://ai.google.dev/gemini-api/docs/models
 */
export const MAIN_MODEL = "gemini-3.5-flash-lite";

/** Segunda tentativa, quando o principal está sobrecarregado ou sem cota. */
export const FALLBACK_MODEL = "gemini-3.8-flash";
