"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  getApiErrorMessage,
  getCurrentUser,
  signInWithEmail,
  signOutFromAuth,
  signUpWithEmail,
  type AuthUser,
} from "@/lib/auth-api";

type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "error";

interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  error: string | null;
  refreshSession: () => Promise<AuthUser | null>;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (name: string, email: string, password: string) => Promise<AuthUser>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const sessionRequestId = useRef(0);

  const refreshSession = useCallback(async () => {
    const requestId = ++sessionRequestId.current;
    setStatus("loading");
    setError(null);

    try {
      const currentUser = await getCurrentUser();
      if (requestId !== sessionRequestId.current) return currentUser;
      setUser(currentUser);
      setStatus(currentUser ? "authenticated" : "unauthenticated");
      return currentUser;
    } catch (sessionError) {
      if (requestId !== sessionRequestId.current) throw sessionError;
      setUser(null);
      setStatus("error");
      setError(getApiErrorMessage(sessionError));
      throw sessionError;
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;
    const requestId = ++sessionRequestId.current;

    getCurrentUser()
      .then((currentUser) => {
        if (!isCurrent || requestId !== sessionRequestId.current) return;
        setUser(currentUser);
        setStatus(currentUser ? "authenticated" : "unauthenticated");
      })
      .catch((sessionError: unknown) => {
        if (!isCurrent || requestId !== sessionRequestId.current) return;
        setUser(null);
        setStatus("error");
        setError(getApiErrorMessage(sessionError));
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      await signInWithEmail(email, password);
      const currentUser = await refreshSession();

      if (!currentUser) {
        throw new Error("Login completed, but no active session was returned.");
      }

      return currentUser;
    },
    [refreshSession],
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      await signUpWithEmail(name, email, password);
      const currentUser = await refreshSession();

      if (!currentUser) {
        throw new Error(
          "Registration completed, but no active session was returned.",
        );
      }

      return currentUser;
    },
    [refreshSession],
  );

  const signOut = useCallback(async () => {
    await signOutFromAuth();
    sessionRequestId.current += 1;
    setUser(null);
    setStatus("unauthenticated");
    setError(null);
  }, []);

  const value = useMemo(
    () => ({ user, status, error, refreshSession, signIn, signUp, signOut }),
    [user, status, error, refreshSession, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
