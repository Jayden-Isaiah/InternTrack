import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 8080;

/**
 * Détermine l'adresse du backend Spring Boot.
 *
 * 1. EXPO_PUBLIC_API_URL (fichier .env) a toujours priorité : à utiliser pour le
 *    mode tunnel, un backend déployé, etc.
 * 2. Sinon, on réutilise l'adresse IP de ton PC telle qu'Expo la connaît
 *    (celle que ton téléphone utilise déjà pour charger l'app). Le backend
 *    tourne sur la même machine, donc aucune IP à écrire à la main.
 * 3. En dernier recours : 10.0.2.2 (alias de ton PC dans l'émulateur Android)
 *    ou localhost.
 */
function resolveApiUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');

  const hostUri = Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    return `http://${host}:${API_PORT}`;
  }

  if (Platform.OS === 'android') return `http://10.0.2.2:${API_PORT}`;
  return `http://localhost:${API_PORT}`;
}

export const API_URL = resolveApiUrl();
