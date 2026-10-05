import api, { setTokens, clearTokens } from './client';
import { saveSession, clearSession } from '../storage/tokenStorage';

async function startSession(data) {
  setTokens(data.accessToken, data.refreshToken);
  await saveSession(data);
  return { email: data.email, fullName: data.fullName };
}

export async function login(email, password) {
  const { data } = await api.post('/api/auth/login', { email, password });
  return startSession(data);
}

export async function register(fullName, email, password) {
  const { data } = await api.post('/api/auth/register', { fullName, email, password });
  return startSession(data);
}

export async function logout() {
  clearTokens();
  await clearSession();
}
