"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  listenAuth,
  getUserData,
  loginUser,
  logoutUser,
  isFirebaseConfigured,
  type AppUser,
} from "@/app/lib/firebase";

interface AuthContextValue {
  firebaseReady: boolean;
  loading: boolean;
  user: AppUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Handle case where Firebase is not configured
    if (!isFirebaseConfigured) {
      // Set loading to false on next tick to avoid cascading renders
      const timeout = setTimeout(() => setLoading(false), 0);
      return () => clearTimeout(timeout);
    }

    // Listen to auth state changes
    const unsub = listenAuth(async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      // Wait for user data to load from Firestore
      try {
        // Always fetch from Firestore (loginUser ensures doc exists)
        const data = await getUserData(fbUser.uid);
        if (data) {
          setUser(data);
        } else {
          // Fallback - should rarely happen now
          setUser({
            uid: fbUser.uid,
            email: fbUser.email ?? "",
            role: "user",
          });
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        // Last resort fallback
        setUser({
          uid: fbUser.uid,
          email: fbUser.email ?? "",
          role: "user",
        });
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      await loginUser(email, password);
      // User data will be loaded by the auth state listener
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    await logoutUser();
  };

  const refresh = async () => {
    if (!user) return;
    try {
      const data = await getUserData(user.uid);
      if (data) setUser(data);
    } catch (error) {
      console.error("Error refreshing user data:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{ firebaseReady: isFirebaseConfigured, loading, user, login, logout, refresh }}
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
