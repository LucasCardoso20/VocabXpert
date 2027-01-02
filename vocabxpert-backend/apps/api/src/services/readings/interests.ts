/** Mesmos ids de APP_INTERESTS no app. */
export const APP_INTERESTS = [
  "tv_series",
  "football",
  "volleyball",
  "basketball",
  "books",
  "nature",
  "meditation",
  "history",
  "philosophy",
  "psychology",
  "technology",
  "music",
  "travel",
  "cooking",
  "work",
];

/** Interesses escritos à mão viram um assunto só, mesmo com maiúsculas ou espaços diferentes. */
export function interestKey(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Sem interesses no perfil, valem todos os do app. */
export function readingInterests(names: string[]) {
  const keys = [...new Set(names.map(interestKey).filter(Boolean))];
  return keys.length > 0 ? keys : APP_INTERESTS;
}

/** Os assuntos do objetivo vêm primeiro: são eles que ganham texto antes. */
export function readingSubjects(goalTopics: string[], interestNames: string[]) {
  return [...new Set([...goalTopics.map(interestKey), ...readingInterests(interestNames)])];
}

/** O interesse com menos textos, para a biblioteca crescer variada. */
export function leastCoveredInterest(interests: string[], texts: { interest: string }[]) {
  const count = (interest: string) => texts.filter((text) => text.interest === interest).length;
  return interests.reduce((best, current) => (count(current) < count(best) ? current : best));
}
