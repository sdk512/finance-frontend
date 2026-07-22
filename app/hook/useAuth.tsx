"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  listenAuth,
  loginUser,
  logoutUser,
  isFirebaseConfigured,
} from "@/app/lib/firebase";

/**
 * Minimal, raw Firebase Auth identity — NOT the Firestore profile.
 * For role/companyId/name/etc, use useUserProfile() from
 * app/context/UserProfileContext.tsx instead. Keeping this hook limited
 * to what onAuthStateChanged gives us for free (no Firestore read) means
 * `loading` flips to false the instant Firebase Auth resolves, instead of
 * waiting on a network round-trip. The profile context then does the one
 * Firestore read for the app, instead of every consumer fetching it again.
 */
interface AuthUser {
  uid: string;
  email: string;
}

interface AuthContextValue {
  firebaseReady: boolean;
  loading: boolean;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Handle case where Firebase is not configured
    if (!isFirebaseConfigured) {
      // Set loading to false on next tick to avoid cascading renders
      const timeout = setTimeout(() => setLoading(false), 0);
      return () => clearTimeout(timeout);
    }

    // Listen to auth state changes. This callback fires with data Firebase
    // Auth already has locally (ID token) — no Firestore call needed here.
    const unsub = listenAuth((fbUser) => {
      setUser(fbUser ? { uid: fbUser.uid, email: fbUser.email ?? "" } : null);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const login = async (email: string, password: string) => {
    await loginUser(email, password);
    // Auth state listener above will pick up the new user automatically.
    // Firestore profile (role, companyId, etc) is loaded separately by
    // UserProfileProvider — not duplicated here.
  };

  const logout = async () => {
    await logoutUser();
  };

  return (
    <AuthContext.Provider
      value={{ firebaseReady: isFirebaseConfigured, loading, user, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
