const CONTACT_DATA = [
  /[^\s@]+@[^\s@]+\.[^\s@]+/g,
  /\b(?:https?:\/\/|www\.)\S+/gi,
  // Telefones e documentos: 8 dígitos ou mais, mesmo com pontos, traços e espaços.
  /\+?\d(?:[\s().\/-]*\d){7,}/g,
];

/**
 * Tira e-mails, links, telefones e documentos do que a pessoa escreveu livremente.
 * No plano grátis do Gemini, o Google pode usar e revisar o que recebe:
 * https://ai.google.dev/gemini-api/terms
 */
export function removeContactData(text: string): string {
  return CONTACT_DATA.reduce((clean, pattern) => clean.replace(pattern, "…"), text).trim();
}
