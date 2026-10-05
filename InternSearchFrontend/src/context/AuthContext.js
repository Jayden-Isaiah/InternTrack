import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth';
import { setSessionExpiredHandler, setTokens } from '../api/client';
import { loadSession } from '../storage/tokenStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    // Appelé par le client API quand le refresh token est refusé : retour à l'écran de connexion.
    setSessionExpiredHandler(() => setUser(null));

    // Au lancement : l'utilisateur était-il déjà connecté ?
    (async () => {
      try {
        const session = await loadSession();
        if (session) {
          setTokens(session.accessToken, session.refreshToken);
          setUser(session.user);
        }
      } finally {
        setInitializing(false);
      }
    })();
  }, []);

  const signIn = useCallback(async (email, password) => {
    setUser(await authApi.login(email, password));
  }, []);

  const signUp = useCallback(async (fullName, email, password) => {
    setUser(await authApi.register(fullName, email, password));
  }, []);

  const signOut = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, initializing, signIn, signUp, signOut }),
    [user, initializing, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé à l’intérieur de <AuthProvider>');
  return context;
}
