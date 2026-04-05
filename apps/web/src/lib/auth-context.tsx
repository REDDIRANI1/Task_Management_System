"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { setAccessToken, setOnAuthFailure } from "./api-client";

interface AuthContextType {
  isAuthReady: boolean;
  isAuthenticated: boolean;
  login: (accessToken: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = useCallback((token: string) => {
    setAccessToken(token);
    setIsAuthenticated(true);
    setIsAuthReady(true);
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore
    }
    setAccessToken(null);
    setIsAuthenticated(false);
    setIsAuthReady(true);
  }, []);

  useEffect(() => {
    let cancelled = false;

    setOnAuthFailure(() => {
      setAccessToken(null);
      if (!cancelled) {
        setIsAuthenticated(false);
        setIsAuthReady(true);
      }
    });

    // Try to refresh on mount in case a valid refresh cookie exists
    fetch("/api/auth/refresh", { method: "POST", credentials: "include" })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("No session");
      })
      .then((data) => {
        if (!cancelled) {
          setAccessToken(data.accessToken);
          setIsAuthenticated(true);
        }
      })
      .catch(() => {
        // No valid session, stay logged out
      })
      .finally(() => {
        if (!cancelled) {
          setIsAuthReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthReady, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
