"use client";

import { useEffect, useState } from "react";
import { useUserProfile } from "@/app/context/UserProfileContext";
import { getCompany } from "@/app/lib/firestore/companies";

const roleLabel: Record<string, string> = {
  super_admin: "Super Admin",
  company_admin: "Company Admin",
  user: "User",
};

export default function DashboardOverviewPage() {
  const { profile } = useUserProfile();
  const [companyName, setCompanyName] = useState<string>("Platform");

  useEffect(() => {
    let active = true;

    async function loadCompanyName() {
      if (!profile?.companyId) {
        setCompanyName("Platform");
        return;
      }

      try {
        const company = await getCompany(profile.companyId);
        if (active) {
          setCompanyName(company?.name ?? profile.companyId);
        }
      } catch {
        if (active) {
          setCompanyName(profile.companyId);
        }
      }
    }

    void loadCompanyName();

    return () => {
      active = false;
    };
  }, [profile?.companyId]);

  if (!profile) return null;

  const formattedRole = roleLabel[profile.role] ?? profile.role.replace("_", " ");
  const createdAt = profile.createdAt?.toDate?.().toLocaleString() ?? "Unknown";

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              Welcome, {profile.name || profile.email}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {profile.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              {formattedRole}
            </span>
            <span className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground">
              {profile.isActive ? "Active account" : "Inactive account"}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted-foreground">
          <span className="rounded-md bg-muted px-3 py-1.5">
            Role: <span className="font-medium text-foreground">{formattedRole}</span>
          </span>
          <span className="rounded-md bg-muted px-3 py-1.5">
            Company: <span className="font-medium text-foreground">{companyName}</span>
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Profile details</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-background/70 p-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Name</div>
            <div className="mt-1 font-medium text-foreground">{profile.name || profile.email}</div>
          </div>
          <div className="rounded-lg border border-border bg-background/70 p-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Email</div>
            <div className="mt-1 font-medium text-foreground">{profile.email}</div>
          </div>
          <div className="rounded-lg border border-border bg-background/70 p-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Role</div>
            <div className="mt-1 font-medium text-foreground">{formattedRole}</div>
          </div>
          <div className="rounded-lg border border-border bg-background/70 p-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Company</div>
            <div className="mt-1 font-medium text-foreground">{profile.companyId || "Platform"}</div>
          </div>
          <div className="rounded-lg border border-border bg-background/70 p-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Status</div>
            <div className="mt-1 font-medium text-foreground">{profile.isActive ? "Active" : "Inactive"}</div>
          </div>
          <div className="rounded-lg border border-border bg-background/70 p-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Created</div>
            <div className="mt-1 font-medium text-foreground">{createdAt}</div>
          </div>
          <div className="rounded-lg border border-border bg-background/70 p-3 md:col-span-2">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Created by</div>
            <div className="mt-1 font-medium text-foreground">{profile.createdBy || "System"}</div>
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        {profile.role === "super_admin" &&
          "Company management, KPIs, and platform-wide reports will appear here in the next module."}
        {profile.role === "company_admin" &&
          "Team management and your company's summary dashboard will appear here next."}
        {profile.role === "user" &&
          "Customer & loan management, repayment tracking, and your daily collections will appear here next."}
      </div>
    </div>
  );
}
