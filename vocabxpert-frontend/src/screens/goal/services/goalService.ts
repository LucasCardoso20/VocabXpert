import apiClient from '../../../api/client';
import type { TargetLevel } from '../../../services/profileService';

export type StudyFocus = 'SPEAKING' | 'LISTENING' | 'READING' | 'WRITING' | 'BALANCED';

/** O que o app entendeu da conversa. Muda textos, palavras, exemplos e exercícios. */
export type GoalPlan = {
  summary: string;
  /** Ids de interesses do app ou assuntos escritos pela IA. */
  topics: string[];
  focus: StudyFocus;
};

export type ChatMessage = { from: 'vox' | 'user'; text: string };

export type Learner = {
  nativeLanguage: string;
  targetLanguage: string;
  level: TargetLevel;
};

type GoalChatReply = {
  reply: string;
  suggestions: string[];
  done: boolean;
  plan: GoalPlan;
};

export async function askVox(learner: Learner, messages: ChatMessage[]): Promise<GoalChatReply> {
  const response = await apiClient.post<GoalChatReply>('/goal-chat', { ...learner, messages });

  return response.data;
}

export async function saveGoal(languageId: string, plan: GoalPlan): Promise<void> {
  await apiClient.put(`/profile/languages/${languageId}/goal`, plan);
}
