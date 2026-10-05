import axios from 'axios';
import { API_URL } from '../config';
import { saveSession, clearSession } from '../storage/tokenStorage';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Les tokens vivent en mémoire pendant que l'app tourne (rapide, pas d'accès
// disque à chaque requête). Le stockage sécurisé sert uniquement à les retrouver
// au prochain lancement de l'app.
let accessToken = null;
let refreshToken = null;
let onSessionExpired = () => {};

export function setTokens(access, refresh) {
  accessToken = access;
  refreshToken = refresh;
}

export function clearTokens() {
  accessToken = null;
  refreshToken = null;
}

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

const isAuthRoute = (url = '') => url.startsWith('/api/auth/');

// 1) Ajoute le token d'accès à chaque requête protégée.
//    Les routes /api/auth/* n'en ont pas besoin (et un vieux token expiré ne doit
//    jamais les gêner).
api.interceptors.request.use((config) => {
  if (accessToken && !isAuthRoute(config.url)) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// 2) Si le token d'accès a expiré (le backend répond 401), on en demande un nouveau
//    avec le refresh token, puis on rejoue la requête échouée une seule fois.
//    Plusieurs requêtes qui échouent en même temps partagent le même refresh.
let refreshPromise = null;

async function refreshSession() {
  if (!refreshToken) throw new Error('Aucun refresh token');
  // axios "nu" (pas l'instance api) : évite de repasser dans cet intercepteur.
  const { data } = await axios.post(
    `${API_URL}/api/auth/refresh`,
    { refreshToken },
    { timeout: 15000 }
  );
  setTokens(data.accessToken, data.refreshToken);
  await saveSession(data);
  return data.accessToken;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    // Ce backend ne renvoie jamais 403 pour un manque de permission (il répond 404
    // pour les ressources des autres), donc 401 et 403 signifient "session invalide".
    const authFailed = status === 401 || status === 403;

    if (authFailed && original && !original._retry && !isAuthRoute(original.url) && refreshToken) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = refreshSession().finally(() => {
            refreshPromise = null;
          });
        }
        const newAccessToken = await refreshPromise;
        original.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(original);
      } catch {
        // Le refresh token est lui aussi expiré ou invalide : il faut se reconnecter.
        clearTokens();
        await clearSession();
        onSessionExpired();
      }
    }
    return Promise.reject(error);
  }
);

export default api;
