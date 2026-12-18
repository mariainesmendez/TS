import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, onUnauthorized, type Me } from "./api";
import { readToken, writeToken } from "./token";

type AuthState = {
  me: Me | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<unknown>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [hasToken, setHasToken] = useState<boolean | null>(null);

  useEffect(() => {
    readToken().then((t) => setHasToken(!!t));
  }, []);

  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get<Me>("/api/v1/me"),
    enabled: hasToken === true,
    retry: false,
    staleTime: 60_000,
  });

  const clear = useCallback(async () => {
    await writeToken(null);
    setHasToken(false);
    qc.clear();
  }, [qc]);

  useEffect(() => {
    // A token the server no longer accepts (expired / signed out elsewhere).
    onUnauthorized(() => void clear());
  }, [clear]);

  const afterAuth = useCallback(async () => {
    setHasToken(true);
    // Everything cached so far was fetched anonymously (wishlist flags etc).
    await qc.invalidateQueries();
  }, [qc]);

  const value: AuthState = {
    me: hasToken ? (meQuery.data ?? null) : null,
    loading: hasToken === null || (hasToken && meQuery.isLoading),
    signIn: async (email, password) => {
      await api.post("/api/auth/sign-in/email", { email, password });
      await afterAuth();
    },
    signUp: async (name, email, password) => {
      await api.post("/api/auth/sign-up/email", { name, email, password });
      await afterAuth();
    },
    signOut: async () => {
      try {
        await api.post("/api/auth/sign-out");
      } catch {
        // Signing out locally is what matters.
      }
      await clear();
    },
    refresh: () => meQuery.refetch(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
