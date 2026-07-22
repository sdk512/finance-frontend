"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiHome,
  FiBriefcase,
  FiUsers,
  FiUserPlus,
  FiCreditCard,
  FiLogOut,
} from "react-icons/fi";
import { useAuth } from "@/app/hook/useAuth";
import { UserProfileProvider, useUserProfile } from "@/app/context/UserProfileContext";
import type { UserRole } from "@/app/types";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: <FiHome />, roles: ["super_admin", "company_admin", "user"] },
  { href: "/dashboard/companies", label: "Companies", icon: <FiBriefcase />, roles: ["super_admin"] },
  { href: "/dashboard/team", label: "Team", icon: <FiUsers />, roles: ["company_admin"] },
  { href: "/dashboard/customers", label: "Customers", icon: <FiUserPlus />, roles: ["user"] },
  { href: "/dashboard/loans", label: "Loans", icon: <FiCreditCard />, roles: ["user"] },
];

function DashboardShell({ children }: { children: ReactNode }) {
  // NOTE: assumes useAuth() also exposes a `logout` function alongside
  // `user`/`loading`. If your hook doesn't have one yet, add:
  //   const logout = () => signOut(auth);
  // to app/hook/useAuth.ts and return it from the hook.
  const { user, logout } = useAuth();
  const { profile, loading, error } = useUserProfile();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Loading your dashboard…
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="text-sm text-destructive">{error ?? "Unable to load your profile."}</p>
        <button
          onClick={handleLogout}
          className="rounded-md border border-border px-4 py-2 text-sm text-foreground hover:bg-accent/40"
        >
          Sign out
        </button>
      </div>
    );
  }

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(profile.role));

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 flex-col border-r border-border bg-card px-4 py-6 md:flex">
        <div className="mb-8 px-2">
          <p className="text-lg font-semibold text-foreground">Finance Tracker</p>
          <div className="mt-2 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            {profile.role === "super_admin"
              ? "Super Admin"
              : profile.role === "company_admin"
                ? "Company Admin"
                : "User"}
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {visibleItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-foreground transition hover:bg-accent/40"
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-border pt-4">
          <p className="truncate px-2 text-xs text-muted-foreground">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground transition hover:bg-accent/40"
          >
            <FiLogOut /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 px-4 py-6 md:px-8">{children}</main>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <UserProfileProvider>
      <DashboardShell>{children}</DashboardShell>
    </UserProfileProvider>
  );
}
