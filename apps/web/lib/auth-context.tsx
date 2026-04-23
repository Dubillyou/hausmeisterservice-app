"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "./api";

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: { sub: string; roles: string[] } | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [user, setUser] = useState<{ sub: string; roles: string[] } | null>(null);

  useEffect(() => {
    const storedAccessToken = window.localStorage.getItem("hm_access_token");
    const storedRefreshToken = window.localStorage.getItem("hm_refresh_token");
    const storedUser = window.localStorage.getItem("hm_user");
    if (storedAccessToken) setAccessToken(storedAccessToken);
    if (storedRefreshToken) setRefreshToken(storedRefreshToken);
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      accessToken,
      refreshToken,
      user,
      login: async (email, password) => {
        const result = await apiRequest<{ accessToken: string; refreshToken: string; user: { sub: string; roles: string[] } }>(
          "/auth/login",
          undefined,
          { method: "POST", body: JSON.stringify({ email, password }) },
        );
        setAccessToken(result.accessToken);
        setRefreshToken(result.refreshToken);
        setUser(result.user);
        window.localStorage.setItem("hm_access_token", result.accessToken);
        window.localStorage.setItem("hm_refresh_token", result.refreshToken);
        window.localStorage.setItem("hm_user", JSON.stringify(result.user));
      },
      logout: async () => {
        if (accessToken) {
          try {
            await apiRequest("/auth/logout", accessToken, { method: "POST" });
          } catch {
            // ignore logout transport errors for local cleanup
          }
        }
        setAccessToken(null);
        setRefreshToken(null);
        setUser(null);
        window.localStorage.removeItem("hm_access_token");
        window.localStorage.removeItem("hm_refresh_token");
        window.localStorage.removeItem("hm_user");
      },
    }),
    [accessToken, refreshToken, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("AuthContext missing");
  }
  return context;
}
