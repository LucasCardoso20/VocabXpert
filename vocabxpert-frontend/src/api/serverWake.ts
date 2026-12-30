import axios from 'axios';
import { useSyncExternalStore } from 'react';

import { getApiBaseUrl } from './baseUrl';

/**
 * A hospedagem grátis desliga o servidor após 15 minutos sem uso, e ele leva
 * cerca de um minuto para voltar. Antes de cada requisição, este módulo espera
 * o servidor responder, para que ela não estoure o próprio tempo limite.
 */
const ASLEEP_AFTER_MS = 14 * 60_000;
const MAX_WAIT_MS = 120_000;
const RETRY_DELAY_MS = 3_000;
const NOTICE_DELAY_MS = 2_500;

const healthUrl = `${getApiBaseUrl()}/health`;
// O servidor no computador de quem desenvolve (http) não dorme.
const canSleep = healthUrl.startsWith('https://');

let lastResponseAt = 0;
let pendingWake: Promise<void> | null = null;
let isWaking = false;
const listeners = new Set<() => void>();

function setIsWaking(value: boolean) {
  if (isWaking === value) return;

  isWaking = value;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

async function waitForServer() {
  const deadline = Date.now() + MAX_WAIT_MS;

  while (Date.now() < deadline) {
    try {
      const { data } = await axios.get(healthUrl, {
        timeout: deadline - Date.now(),
      });

      if (data?.ok === true) {
        markServerAwake();
        return;
      }
    } catch (error) {
      const gotResponse = axios.isAxiosError(error) && Boolean(error.response);

      // Sem resposta (celular sem internet, por exemplo): a requisição que está
      // esperando segue e mostra o próprio erro.
      if (!gotResponse) return;
    }

    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
  }
}

export function markServerAwake() {
  lastResponseAt = Date.now();
}

/** Nunca falha: se o servidor não acordar, quem chamou recebe o erro da própria requisição. */
export function ensureServerAwake(): Promise<void> {
  if (!canSleep || Date.now() - lastResponseAt < ASLEEP_AFTER_MS) {
    return Promise.resolve();
  }

  if (!pendingWake) {
    // Com o servidor já ligado a resposta é rápida, e o aviso nem aparece.
    const notice = setTimeout(() => setIsWaking(true), NOTICE_DELAY_MS);

    pendingWake = waitForServer().finally(() => {
      clearTimeout(notice);
      setIsWaking(false);
      pendingWake = null;
    });
  }

  return pendingWake;
}

export function useIsServerWaking(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isWaking,
    () => false
  );
}
