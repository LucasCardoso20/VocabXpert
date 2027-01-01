type Candidate = {
  createdAt: Date;
  progresses: { nextDueAt: Date | null }[];
};

/**
 * Escolhe as palavras que mais precisam de lembrete, na mesma ordem do estudo:
 * vencidas (a mais atrasada primeiro), nunca estudadas (a mais nova primeiro) e,
 * por fim, as que têm revisão marcada para depois.
 */
export function pickReminderWords<T extends Candidate>(words: T[], now: Date, limit: number): T[] {
  const nextDue = (word: T) => word.progresses[0]?.nextDueAt?.getTime() ?? Infinity;
  const group = (word: T) => {
    if (word.progresses.length === 0) return 1;
    return nextDue(word) <= now.getTime() ? 0 : 2;
  };

  return [...words]
    .sort((a, b) => {
      const byGroup = group(a) - group(b);
      if (byGroup !== 0) return byGroup;

      const dueA = nextDue(a);
      const dueB = nextDue(b);
      if (dueA !== dueB) return dueA < dueB ? -1 : 1;

      return b.createdAt.getTime() - a.createdAt.getTime();
    })
    .slice(0, limit);
}
