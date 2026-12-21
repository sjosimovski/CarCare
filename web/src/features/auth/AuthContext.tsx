/**
 * features/auth/AuthContext.tsx
 * ----------------------------------------------------------------------------
 * Holds the logged-in user and exposes login / register / logout to the whole
 * app via the useAuth() hook.
 *
 * On first load it checks whether a stored token still identifies a valid user
 * (by calling /me). While that check runs, `loading` is true so the router can
 * show a spinner instead of briefly flashing the login page.
 */

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { LoginInput, PublicUser, RegisterInput } from '@carcare/shared';
import { authApi } from './auth.api';
import { tokenStore } from '../../lib/tokenStore';
import { setOnAuthFailure } from '../../lib/apiClient';

interface AuthApi {
  user: PublicUser | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthApi | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount: if the apiClient's refresh ever fails, force a logout here.
  useEffect(() => {
    setOnAuthFailure(() => setUser(null));
  }, []);

  // On mount: restore the session if we have a token.
  useEffect(() => {
    let active = true;
    async function restore() {
      if (!tokenStore.getAccess()) {
        setLoading(false);
        return;
      }
      try {
        const { user } = await authApi.me();
        if (active) setUser(user);
      } catch {
        // Token invalid/expired and refresh failed → stay logged out.
        tokenStore.clear();
      } finally {
        if (active) setLoading(false);
      }
    }
    void restore();
    return () => {
      active = false;
    };
  }, []);

  async function login(input: LoginInput) {
    const res = await authApi.login(input);
    tokenStore.set(res.accessToken, res.refreshToken);
    setUser(res.user);
  }

  async function register(input: RegisterInput) {
    const res = await authApi.register(input);
    tokenStore.set(res.accessToken, res.refreshToken);
    setUser(res.user);
  }

  async function logout() {
    const refreshToken = tokenStore.getRefresh();
    // Best-effort server revoke; we log out locally regardless.
    if (refreshToken) await authApi.logout(refreshToken).catch(() => {});
    tokenStore.clear();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthApi {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
