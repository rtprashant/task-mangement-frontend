import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/auth.service';
import {
  clearAccessToken,
  setUnauthorizedHandler,
} from './authTokenStore';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    clearAccessToken();
    setUser(null);
  }, []);

  const applySession = useCallback((payload) => {
    setUser(payload.user);
  }, []);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    try {
      const data = await authService.me();
      applySession(data);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [applySession, clearSession]);

  useEffect(() => {
    setUnauthorizedHandler(() => clearSession());
    bootstrap();
    return () => setUnauthorizedHandler(null);
  }, [bootstrap, clearSession]);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    applySession(data);
    return data;
  };

  const logout = async () => {
    await authService.logout();
    clearSession();
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      bootstrap,
      setUser,
    }),
    [user, loading, bootstrap]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
