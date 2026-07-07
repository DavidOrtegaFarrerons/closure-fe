import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "../api/client";
import type { AuthCredentials, RegisterInput } from "../api/types";
import type { Profile } from "../types";

type AuthStatus = "loading" | "authed" | "guest";

interface AuthContextValue {
  status: AuthStatus;
  profile: Profile | null;
  login: (input: AuthCredentials) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getSession()
      .then((session) => {
        if (cancelled) return;
        setProfile(session?.profile ?? null);
        setStatus(session ? "authed" : "guest");
      })
      .catch(() => {
        if (!cancelled) setStatus("guest");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (input: AuthCredentials) => {
    const session = await api.login(input);
    setProfile(session.profile);
    setStatus("authed");
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const session = await api.register(input);
    setProfile(session.profile);
    setStatus("authed");
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setProfile(null);
    setStatus("guest");
  }, []);

  return <AuthContext.Provider value={{ status, profile, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
