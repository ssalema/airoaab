import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { isSessionRejected, setSessionExpiredHandler, takeSessionRestore, tokenStore } from '../api/http';
import { authApi } from '../api/services';
import { clearPersistedQueries } from '../api/queryPersistence';
import { clearSessionHint, readSessionHint, saveSessionHint } from '../api/sessionHint';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  // Last user in this tab, shown while the session is checked.
  const [user, setUser] = useState(readSessionHint);
  // loading | authenticated | guest | unreachable (session could not be checked)
  const [status, setStatus] = useState('loading');
  const [sessionError, setSessionError] = useState(null);
  const [retrying, setRetrying] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus('guest');
    // Remove private data; keep the public settings for the login screen.
    queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'site' });
    clearPersistedQueries();
    clearSessionHint();
  }, [queryClient]);

  useEffect(() => {
    if (status === 'authenticated' && user) saveSessionHint(user);
  }, [status, user]);

  /** Restores the session. Only a server rejection signs out. */
  const restoreSession = useCallback(() => {
    setRetrying(true);
    // The first call uses the refresh started in main.jsx.
    return takeSessionRestore()
      .then((data) => {
        setUser(data.user);
        setSessionError(null);
        setStatus('authenticated');
      })
      .catch((error) => {
        setSessionError(error);
        // Also removes the restored data.
        if (isSessionRejected(error)) clearSession();
        else setStatus('unreachable');
      })
      .finally(() => setRetrying(false));
  }, [clearSession]);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  // Retry when back online.
  useEffect(() => {
    if (status !== 'unreachable') return undefined;
    const retry = () => restoreSession();
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [status, restoreSession]);

  useEffect(() => {
    setSessionExpiredHandler(clearSession);
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    setSigningIn(true);
    try {
      const { data } = await authApi.login(credentials);
      tokenStore.set(data.accessToken);
      setUser(data.user);
      setStatus('authenticated');
      return data.user;
    } finally {
      setSigningIn(false);
    }
  }, []);

  /** Waits for the server, or a reload would sign back in. */
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      // The session is already over.
      if (!isSessionRejected(error)) throw error;
    }
    clearSession();
  }, [clearSession]);

  const applySession = useCallback(({ user: nextUser, accessToken }) => {
    if (accessToken) tokenStore.set(accessToken);
    if (nextUser) setUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({
      user, status, isAuthenticated: status === 'authenticated', login, logout, applySession, restoreSession, sessionError, retrying, signingIn,
    }),
    [user, status, login, logout, applySession, restoreSession, sessionError, retrying, signingIn],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
