"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useUserProfile } from "@/app/context/UserProfileContext";
import type { UserRole } from "@/app/types";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
  /** Where to send the user if their role isn't allowed. Defaults to /dashboard */
  redirectTo?: string;
}

/**
 * Wrap any page/section with this to restrict it to specific roles.
 * Usage:
 *   <RoleGuard allowedRoles={["super_admin"]}>
 *     <CompaniesAdminPage />
 *   </RoleGuard>
 */
export function RoleGuard({ allowedRoles, children, redirectTo = "/dashboard" }: RoleGuardProps) {
  const { profile, loading, error } = useUserProfile();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!profile || error) {
      router.replace("/login");
      return;
    }
    if (!allowedRoles.includes(profile.role)) {
      router.replace(redirectTo);
    }
  }, [profile, loading, error, allowedRoles, redirectTo, router]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (!profile || error || !allowedRoles.includes(profile.role)) {
    return null;
  }

  return <>{children}</>;
}
