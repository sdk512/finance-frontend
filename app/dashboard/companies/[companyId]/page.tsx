"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { RoleGuard } from "@/app/components/RoleGuard";
import { getCompany, updateCompany } from "@/app/lib/firestore/companies";
import { callAdminApi } from "@/app/lib/apiClient";
import type { Company } from "@/app/types";

interface CreateCompanyAdminResponse {
  uid: string;
  email: string;
  tempPassword: string;
}

function CompanyDetailContent() {
  const params = useParams<{ companyId: string }>();
  const router = useRouter();

  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState("");
  const [createdAdmin, setCreatedAdmin] = useState<CreateCompanyAdminResponse | null>(null);

  const load = async () => {
    setLoading(true);
    const data = await getCompany(params.companyId);
    setCompany(data);
    setLoading(false);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.companyId]);

  const toggleActive = async () => {
    if (!company) return;
    await updateCompany(company.id, { isActive: !company.isActive });
    await load();
  };

  const handleAssignAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!company) return;
    setAssigning(true);
    setAssignError("");
    setCreatedAdmin(null);
    try {
      const result = await callAdminApi<CreateCompanyAdminResponse>(
        "/api/admin/create-company-admin",
        { companyId: company.id, name: adminName, email: adminEmail }
      );
      setCreatedAdmin(result);
      setAdminName("");
      setAdminEmail("");
      await load();
    } catch (err) {
      setAssignError(err instanceof Error ? err.message : "Failed to create company admin");
    } finally {
      setAssigning(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (!company) {
    return (
      <div>
        <p className="text-sm text-destructive">Company not found.</p>
        <button
          onClick={() => router.push("/dashboard/companies")}
          className="mt-3 text-sm text-primary hover:underline"
        >
          Back to Companies
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <button
        onClick={() => router.push("/dashboard/companies")}
        className="mb-4 text-sm text-muted-foreground hover:underline"
      >
        ← Back to Companies
      </button>

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{company.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {company.contactEmail || "No contact email"} · {company.contactPhone || "No phone"}
          </p>
        </div>
        <button
          onClick={toggleActive}
          className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent/40"
        >
          {company.isActive ? "Deactivate" : "Activate"}
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-base font-medium text-foreground">Company Admin</h2>

        {company.companyAdminId ? (
          <p className="text-sm text-muted-foreground">
            This company already has an admin assigned (uid: {company.companyAdminId}).
          </p>
        ) : (
          <>
            <form onSubmit={handleAssignAdmin} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Admin Name
                  </label>
                  <input
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-ring/30 focus:border-ring focus:ring-2"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-ring/30 focus:border-ring focus:ring-2"
                  />
                </div>
              </div>

              {assignError && <p className="text-sm text-destructive">{assignError}</p>}

              <button
                type="submit"
                disabled={assigning}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                {assigning ? "Creating account…" : "Create & Assign Admin"}
              </button>
            </form>

            {createdAdmin && (
              <div className="mt-4 rounded-md border border-border bg-accent/20 p-4 text-sm">
                <p className="font-medium text-foreground">Admin account created.</p>
                <p className="mt-1 text-muted-foreground">
                  Share these credentials securely — the temporary password is shown only once:
                </p>
                <p className="mt-2 font-mono text-foreground">Email: {createdAdmin.email}</p>
                <p className="font-mono text-foreground">
                  Temp Password: {createdAdmin.tempPassword}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function CompanyDetailPage() {
  return (
    <RoleGuard allowedRoles={["super_admin"]}>
      <CompanyDetailContent />
    </RoleGuard>
  );
}