import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";

import { login as loginRequest, register as registerRequest, type AuthUser } from "@/services/auth-api";
import { clearStoredSession, getStoredSession, setStoredSession } from "@/utils/session-storage";

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getStoredSession().then((session) => {
      if (cancelled) return;
      if (session) setUser(session.user);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const session = await loginRequest(email, password);
    await setStoredSession(session);
    setUser(session.user);
  };

  const signUp = async (name: string, email: string, password: string) => {
    const session = await registerRequest(name, email, password);
    await setStoredSession(session);
    setUser(session.user);
  };

  const signOut = async () => {
    await clearStoredSession();
    setUser(null);
  };

  const value = useMemo(() => ({ user, isLoading, signIn, signUp, signOut }), [user, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
