import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 3000;

/**
 * Descobre o endereço do backend.
 *
 * 1. EXPO_PUBLIC_API_URL, quando definida (veja .env.example).
 * 2. No navegador, o mesmo host da página.
 * 3. No celular, o computador que está rodando `npx expo start`.
 */
export function getApiBaseUrl(): string {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, '');
  }

  if (Platform.OS === 'web') {
    const host =
      typeof window === 'undefined' ? 'localhost' : window.location.hostname;

    return `http://${host}:${API_PORT}`;
  }

  // Ex.: "192.168.0.10:8081". Só existe em desenvolvimento.
  const devHost = Constants.expoConfig?.hostUri?.split(':')[0];

  if (devHost) {
    return `http://${devHost}:${API_PORT}`;
  }

  console.warn(
    'Endereço do backend não encontrado. Defina EXPO_PUBLIC_API_URL.'
  );

  return `http://localhost:${API_PORT}`;
}
