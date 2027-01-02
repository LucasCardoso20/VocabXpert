import {
  fetchProgressOverview,
  type ProgressActivityItem,
} from '../../progress/services/progressService';
import { fetchReadings, type ReadingSummary } from '../../reading/services/readingService';
import {
  fetchReviewDashboard,
  type ReviewDashboard,
  type ReviewDashboardItem,
} from '../../review/services/reviewService';
import { fetchStudyLists, type StudyList } from '../../study/services/studyService';

/** Cabe em poucos minutos: a pessoa aprende e segue o dia. */
export const DAILY_WORDS = 10;
/** Tempo médio de um exercício, para estimar a duração da sessão. */
const SECONDS_PER_WORD = 30;

type ListDashboard = { list: StudyList; dashboard: ReviewDashboard };

export type Today = {
  /** Null quando nenhuma lista tem palavra nova ou vencida. */
  session: { listId: string; words: number; minutes: number } | null;
  hasWords: boolean;
  studiedToday: boolean;
  streak: number;
  /** Os últimos 7 dias; o último é hoje. */
  week: ProgressActivityItem[];
  wordOfTheDay: ReviewDashboardItem | null;
};

/** A sessão é de uma lista só: a que tem mais palavras vencidas e, empatando, mais novas. */
export function pickSession(dashboards: ListDashboard[]): Today['session'] {
  const [next] = dashboards
    .filter(({ dashboard: { summary } }) => summary.dueNow + summary.newVocabs > 0)
    .sort(
      (a, b) =>
        b.dashboard.summary.dueNow - a.dashboard.summary.dueNow ||
        b.dashboard.summary.newVocabs - a.dashboard.summary.newVocabs
    );

  if (!next) return null;

  const { dueNow, newVocabs } = next.dashboard.summary;
  const words = Math.min(DAILY_WORDS, dueNow + newVocabs);

  return {
    listId: next.list.id,
    words,
    minutes: Math.max(1, Math.round((words * SECONDS_PER_WORD) / 60)),
  };
}

/** Muda uma vez por dia e é a mesma toda vez que a tela abre. */
export function pickWordOfTheDay(items: ReviewDashboardItem[], now = new Date()) {
  const words = items
    .filter(({ translation }) => translation)
    .sort((a, b) => (a.id < b.id ? -1 : 1));

  if (words.length === 0) return null;

  const day = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000
  );
  return words[day % words.length];
}

export async function fetchToday(): Promise<Today> {
  const [overview, lists] = await Promise.all([fetchProgressOverview(), fetchStudyLists()]);

  const dashboards = await Promise.all(
    lists.map(async (list) => ({ list, dashboard: await fetchReviewDashboard(list.id) }))
  );

  return {
    session: pickSession(dashboards),
    hasWords: overview.summary.totalVocabs > 0,
    studiedToday: (overview.activity.at(-1)?.reviews ?? 0) > 0,
    streak: overview.summary.currentStreak,
    week: overview.activity,
    wordOfTheDay: pickWordOfTheDay(dashboards.flatMap(({ dashboard }) => dashboard.items)),
  };
}

/** Sugestão de leitura. A tela vive bem sem ela, então uma falha não aparece. */
export async function fetchNextReading(): Promise<ReadingSummary | null> {
  try {
    const { items } = await fetchReadings();
    return items.find(({ isRead }) => !isRead) ?? null;
  } catch {
    return null;
  }
}
