import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// SecureStore chiffre les valeurs avec le Keychain (iOS) / Keystore (Android).
// Il n'existe pas sur le web : on se rabat alors sur localStorage (dev seulement).
const KEYS = {
  access: 'internsearch.accessToken',
  refresh: 'internsearch.refreshToken',
  user: 'internsearch.user',
};

async function setItem(key, value) {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key) {
  if (Platform.OS === 'web') return localStorage.getItem(key);
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key) {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

/** Enregistre la réponse d'authentification du backend (AuthResponse). */
export async function saveSession({ accessToken, refreshToken, email, fullName }) {
  await setItem(KEYS.access, accessToken);
  await setItem(KEYS.refresh, refreshToken);
  if (email !== undefined) {
    await setItem(KEYS.user, JSON.stringify({ email, fullName }));
  }
}

export async function loadSession() {
  const [accessToken, refreshToken, userJson] = await Promise.all([
    getItem(KEYS.access),
    getItem(KEYS.refresh),
    getItem(KEYS.user),
  ]);
  if (!refreshToken || !userJson) return null;
  try {
    return { accessToken, refreshToken, user: JSON.parse(userJson) };
  } catch {
    return null;
  }
}

export async function clearSession() {
  await Promise.all(Object.values(KEYS).map(deleteItem));
}
