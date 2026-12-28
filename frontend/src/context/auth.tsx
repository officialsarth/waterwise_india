"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { ApiError, apiFetch } from "@/lib/api";

type Status = "loading" | "authed" | "anon";

type AuthValue = {
  status: Status;
  username: string | null;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("loading");
  const [username, setUsername] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const me = await apiFetch<{ username: string }>("/api/auth/me");
      setUsername(me.username);
      setStatus("authed");
    } catch (error) {
      // A 401 means signed out. Any other failure also shows the signed out view.
      if (!(error instanceof ApiError)) throw error;
      setUsername(null);
      setStatus("anon");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signOut = useCallback(async () => {
    try {
      await apiFetch<void>("/api/auth/logout", { method: "POST" });
    } finally {
      setUsername(null);
      setStatus("anon");
      router.push("/");
    }
  }, [router]);

  const value = useMemo(
    () => ({ status, username, refresh, signOut }),
    [status, username, refresh, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
