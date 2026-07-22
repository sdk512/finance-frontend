"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useAuth } from "@/app/hook/useAuth";
import { getUserProfile } from "@/app/lib/firestore/users";
import type { UserProfile } from "@/app/types";

interface UserProfileContextValue {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const UserProfileContext = createContext<UserProfileContextValue | undefined>(undefined);

/**
 * Wraps any subtree that needs to know the signed-in user's role and
 * companyId. Sits on top of the existing useAuth() hook — it does not
 * replace or modify it.
 */
export function UserProfileProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await getUserProfile(user.uid);
      if (!result) {
        setError(
          "No profile record found for this account. Contact your administrator."
        );
        setProfile(null);
      } else if (!result.isActive) {
        setError("This account has been deactivated. Contact your administrator.");
        setProfile(null);
      } else {
        setProfile(result);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load user profile";
      if (/offline|unavailable|network/i.test(msg)) {
        setError("Firestore is currently unreachable. Please check your network connection and Firestore setup.");
      } else if (/permission|denied/i.test(msg)) {
        setError("Firestore permissions are blocking your profile access. Publish the updated rules and ensure your user profile exists.");
      } else {
        setError(msg);
      }
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      void load();
    }
  }, [authLoading, load]);

  return (
    <UserProfileContext.Provider
      value={{ profile, loading: authLoading || loading, error, refresh: load }}
    >
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile(): UserProfileContextValue {
  const ctx = useContext(UserProfileContext);
  if (!ctx) {
    throw new Error("useUserProfile must be used within a UserProfileProvider");
  }
  return ctx;
}
