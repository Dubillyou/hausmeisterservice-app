import { createContext, useContext, useMemo, useState } from "react";
import { mobileAppState } from "./app-state";

type AuthContextValue = {
  accessToken: string | null;
  refreshToken: string | null;
  user: { sub: string; roles: string[] } | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [user, setUser] = useState<{ sub: string; roles: string[] } | null>(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      accessToken,
      refreshToken,
      user,
      login: async (email, password) => {
        const response = await fetch(`${mobileAppState.apiBaseUrl}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        if (!response.ok) {
          throw new Error("Login fehlgeschlagen");
        }
        const data = await response.json();
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        setUser(data.user);
      },
      logout: () => {
        setAccessToken(null);
        setRefreshToken(null);
        setUser(null);
      },
    }),
    [accessToken, refreshToken, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("AuthProvider missing");
  return context;
}
