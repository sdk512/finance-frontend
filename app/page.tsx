"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./hook/useAuth";
import { useUserProfile } from "./context/UserProfileContext";
import { listCompanies } from "./lib/firestore/companies";
import type { Company } from "./types";

export default function Home() {
  const { user, loading } = useAuth();
  const { profile } = useUserProfile();
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, router, user]);

  useEffect(() => {
    if (profile?.role !== "super_admin") return;

    let active = true;
    async function loadCompanies() {
      setLoadingCompanies(true);
      try {
        const data = await listCompanies();
        if (active) setCompanies(data);
      } catch {
        if (active) setCompanies([]);
      } finally {
        if (active) setLoadingCompanies(false);
      }
    }

    void loadCompanies();
    return () => {
      active = false;
    };
  }, [profile?.role]);

  if (loading || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Loading your workspace…
      </div>
    );
  }

  const roleTitle =
    profile.role === "super_admin"
      ? "Platform overview"
      : profile.role === "company_admin"
        ? "Company workspace"
        : "Customer workspace";

  return (
    <div className="min-h-screen bg-background px-4 py-8 md:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-medium text-primary">{roleTitle}</p>
              <h1 className="text-3xl font-semibold text-foreground">
                Welcome, {profile.name || profile.email}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {profile.role === "super_admin"
                  ? "You can manage companies and oversee the platform from here."
                  : profile.role === "company_admin"
                    ? "You can coordinate your team and company operations from here."
                    : "You can work on customers, loans, and repayments from here."}
              </p>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Open dashboard
            </Link>
          </div>
        </div>

        {profile.role === "super_admin" ? (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Companies</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  A list of all companies available on the platform.
                </p>
              </div>
              <Link href="/dashboard/companies" className="text-sm font-medium text-primary hover:underline">
                View all
              </Link>
            </div>

            {loadingCompanies ? (
              <div className="mt-6 text-sm text-muted-foreground">Loading companies…</div>
            ) : companies.length === 0 ? (
              <div className="mt-6 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                No companies found yet.
              </div>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {companies.map((company) => (
                  <div key={company.id} className="rounded-lg border border-border bg-background/70 p-4">
                    <div className="font-medium text-foreground">{company.name}</div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      {company.address || "No address provided"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-foreground">Quick access</h2>
              <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                {profile.role === "company_admin" ? (
                  <>
                    <p>• Manage your company team</p>
                    <p>• Review customer and loan activity</p>
                    <p>• Monitor account-level progress</p>
                  </>
                ) : (
                  <>
                    <p>• View assigned customers</p>
                    <p>• Track active loans and repayments</p>
                    <p>• Keep your collections workflow up to date</p>
                  </>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-foreground">Profile summary</h2>
              <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                <p>Role: {profile.role}</p>
                <p>Company: {profile.companyId || "Platform"}</p>
                <p>Status: {profile.isActive ? "Active" : "Inactive"}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}