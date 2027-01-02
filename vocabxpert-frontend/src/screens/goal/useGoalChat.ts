import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  askVox,
  type ChatMessage,
  type GoalPlan,
  type Learner,
  type StudyFocus,
} from './services/goalService';

/** Primeiras respostas prontas e os assuntos que cada uma indica, para quando a IA falhar. */
const REASONS = {
  work: ['work'],
  travel: ['travel'],
  study: [],
  living: ['travel'],
  culture: ['tv_series', 'music', 'books'],
  people: [],
} as const;

const FOCUSES: StudyFocus[] = ['SPEAKING', 'LISTENING', 'READING', 'WRITING', 'BALANCED'];

type Chat = {
  /** Sem a abertura, que é traduzida na hora de mostrar. */
  messages: ChatMessage[];
  suggestions: string[];
  /** O melhor entendimento até agora; null antes da primeira resposta. */
  plan: GoalPlan | null;
  done: boolean;
  thinking: boolean;
  /** A pergunta pronta sobre o que praticar já foi feita. */
  askedFocus: boolean;
};

const EMPTY: Chat = {
  messages: [],
  suggestions: [],
  plan: null,
  done: false,
  thinking: false,
  askedFocus: false,
};

/**
 * Conversa curta com o Vox sobre por que aprender o idioma. As respostas são da IA;
 * quando ela falha, entram perguntas prontas, e nada do que a pessoa escreveu se perde.
 */
export function useGoalChat(learner: Learner | null) {
  const { t } = useTranslation();
  const [chat, setChat] = useState<Chat>(EMPTY);
  // Descarta a resposta da IA que chega depois de a pessoa recomeçar ou concluir.
  const latestRequest = useRef(0);

  const opening: ChatMessage = { from: 'vox', text: t('goalChat.opening') };

  const restart = useCallback(() => {
    latestRequest.current++;
    setChat(EMPTY);
  }, []);

  const nativeLanguage = learner?.nativeLanguage;
  const targetLanguage = learner?.targetLanguage;
  useEffect(restart, [nativeLanguage, targetLanguage, restart]);

  /** Junta o que a IA já tinha entendido com a resposta que ela não chegou a ler. */
  const planWithoutAi = (previous: GoalPlan | null, answer: string): GoalPlan => {
    const reason = (Object.keys(REASONS) as (keyof typeof REASONS)[]).find(
      (key) => t(`goalChat.reasons.${key}`) === answer
    );
    const focus = FOCUSES.find((key) => t(`goalChat.focusOptions.${key}`) === answer);

    return {
      summary: [previous?.summary, answer].filter(Boolean).join('. ').slice(0, 300),
      topics: previous?.topics.length ? previous.topics : reason ? [...REASONS[reason]] : [],
      focus: focus ?? previous?.focus ?? 'BALANCED',
    };
  };

  const send = async (text: string) => {
    const answer = text.trim();
    if (!answer || !learner || chat.thinking || chat.done) return;

    const request = ++latestRequest.current;
    const messages: ChatMessage[] = [...chat.messages, { from: 'user', text: answer }];
    const plan = planWithoutAi(chat.plan, answer);
    setChat({ ...chat, messages, plan, suggestions: [], thinking: true });

    try {
      const next = await askVox(learner, [opening, ...messages]);
      if (request !== latestRequest.current) return;

      setChat({
        messages: [...messages, { from: 'vox', text: next.reply }],
        suggestions: next.suggestions,
        plan: next.plan,
        done: next.done,
        thinking: false,
        askedFocus: chat.askedFocus,
      });
    } catch {
      if (request !== latestRequest.current) return;

      // Uma pergunta pronta basta: depois dela, a conversa termina.
      const done = chat.askedFocus || messages.length > 1;
      setChat({
        messages: [
          ...messages,
          { from: 'vox', text: t(done ? 'goalChat.closing' : 'goalChat.focusQuestion') },
        ],
        suggestions: done ? [] : FOCUSES.map((key) => t(`goalChat.focusOptions.${key}`)),
        plan,
        done,
        thinking: false,
        askedFocus: true,
      });
    }
  };

  /** Conclui com o que já foi dito. */
  const finish = () => {
    latestRequest.current++;
    setChat({
      ...chat,
      messages: [...chat.messages, { from: 'vox', text: t('goalChat.closing') }],
      suggestions: [],
      done: true,
      thinking: false,
    });
  };

  return {
    ...chat,
    messages: [opening, ...chat.messages],
    suggestions:
      chat.messages.length === 0
        ? Object.keys(REASONS).map((key) => t(`goalChat.reasons.${key}`))
        : chat.suggestions,
    send,
    finish,
    restart,
  };
}

export type GoalChatState = ReturnType<typeof useGoalChat>;
