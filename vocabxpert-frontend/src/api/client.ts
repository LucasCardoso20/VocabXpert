// src/api/client.ts

import axios from 'axios';
import { isSessionEnded } from '../services/auth/firebaseAuth';
import { getIdToken } from '../services/auth/session';
import { getApiBaseUrl } from './baseUrl';
import { ensureServerAwake, markServerAwake } from './serverWake';

const API_BASE_URL = getApiBaseUrl();

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
  withCredentials: false,
});

apiClient.interceptors.request.use(
  async (config) => {
    // Vem antes do token, que poderia vencer durante a espera.
    await ensureServerAwake();

    const idToken = await getIdToken();

    if (idToken) {
      config.headers.Authorization = `Bearer ${idToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    markServerAwake();

    return response;
  },
  (error) => {
    // Não é falha da API: o app já está voltando para a tela de login.
    if (isSessionEnded(error)) return Promise.reject(error);

    if (error.response) {
      console.error('API Error Response:', error.response.data);
      console.error('API Error Status:', error.response.status);
      console.error('API Error Headers:', error.response.headers);
    } else if (error.request) {
      // Nunca registre error.request nem error.config: eles levam o token de login.
      console.error(
        'API sem resposta:',
        error.config?.method?.toUpperCase(),
        error.config?.url,
        error.code ?? error.message
      );
    } else {
      console.error('API Error Message:', error.message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;