import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { authApi } from '../api/storeApi';
import { setAuthToken } from '../api/client';

const TOKEN_KEY = 'gmj.auth.token';
const USER_KEY = 'gmj.auth.user';

const AuthContext = createContext(null);

/** web expo không có SecureStore -> fallback localStorage */
const storage = {
  async get(key) {
    if (Platform.OS === 'web' && typeof globalThis.localStorage !== 'undefined') {
      return globalThis.localStorage.getItem(key);
    }
    return SecureStore.getItemAsync(key);
  },
  async set(key, value) {
    if (Platform.OS === 'web' && typeof globalThis.localStorage !== 'undefined') {
      globalThis.localStorage.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },
  async remove(key) {
    if (Platform.OS === 'web' && typeof globalThis.localStorage !== 'undefined') {
      globalThis.localStorage.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  const persist = useCallback(async (token, nextUser) => {
    setAuthToken(token);
    setUser(nextUser);
    await Promise.all([
      storage.set(TOKEN_KEY, token),
      storage.set(USER_KEY, JSON.stringify(nextUser)),
    ]);
  }, []);

  // Khôi phục phiên đăng nhập khi app khởi động
  useEffect(() => {
    (async () => {
      try {
        const token = await storage.get(TOKEN_KEY);
        const raw = await storage.get(USER_KEY);
        if (!token) return;

        setAuthToken(token);
        try {
          const me = await authApi.me();
          setUser(me);
          await storage.set(USER_KEY, JSON.stringify(me));
        } catch (err) {
          if (err.isUnauthorized) {
            setAuthToken(null);
            await Promise.all([storage.remove(TOKEN_KEY), storage.remove(USER_KEY)]);
          } else {
            setUser(raw ? JSON.parse(raw) : null);
          }
        }
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  const login = useCallback(
    async (email, password) => {
      const data = await authApi.login({ email, password });
      await persist(data.token, data.user);
      return data.user;
    },
    [persist],
  );

  const register = useCallback(
    async (payload) => {
      const data = await authApi.register(payload);
      await persist(data.token, data.user);
      return data.user;
    },
    [persist],
  );

  const logout = useCallback(async () => {
    setAuthToken(null);
    setUser(null);
    await Promise.all([storage.remove(TOKEN_KEY), storage.remove(USER_KEY)]);
  }, []);

  const value = useMemo(
    () => ({ user, booting, isAuthenticated: !!user, login, register, logout }),
    [user, booting, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải nằm trong <AuthProvider>');
  return ctx;
}
