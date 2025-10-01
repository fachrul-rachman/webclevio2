"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type AuthState = {
  email: string | null;
  token: string | null;
};

type AuthContextValue = AuthState & {
  login: (data: { email: string; token: string }) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("auth");
      if (raw) {
        const parsed = JSON.parse(raw) as AuthState;
        setEmail(parsed.email ?? null);
        setToken(parsed.token ?? null);
      }
    } catch {}
  }, []);

  const persist = useCallback((next: AuthState) => {
    setEmail(next.email);
    setToken(next.token);
    try {
      localStorage.setItem("auth", JSON.stringify(next));
    } catch {}
  }, []);

  const login = useCallback((data: { email: string; token: string }) => {
    persist({ email: data.email, token: data.token });
  }, [persist]);

  const logout = useCallback(() => {
    persist({ email: null, token: null });
  }, [persist]);

  const value = useMemo<AuthContextValue>(() => ({ email, token, login, logout }), [email, token, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

