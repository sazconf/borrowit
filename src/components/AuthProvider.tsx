"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface ClientUser {
  id: string;
  fullName: string;
  email: string;
  nim: string | null;
  faculty: string | null;
  whatsappNumber: string;
  ktmPhotoUrl: string | null;
  ktpPhotoUrl: string | null;
  verificationStatus: string;
  verificationNote: string | null;
  emergencyContact: string | null;
  role: string;
  accountStatus: string;
}

interface AuthContextValue {
  user: ClientUser | null;
  loading: boolean;
  refreshUser: () => Promise<ClientUser | null>;
  setUser: React.Dispatch<React.SetStateAction<ClientUser | null>>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({
  initialUser,
  children,
}: {
  initialUser: ClientUser | null;
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<ClientUser | null>(initialUser);
  const [loading, setLoading] = useState(false);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = await res.json();
      setUser(data.user ?? null);
      return (data.user as ClientUser) ?? null;
    } catch {
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/";
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, refreshUser, setUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
