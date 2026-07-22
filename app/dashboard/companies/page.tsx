"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { FiPlus, FiChevronRight } from "react-icons/fi";
import { RoleGuard } from "@/app/components/RoleGuard";
import { useUserProfile } from "@/app/context/UserProfileContext";
import { createCompany, listCompanies } from "@/app/lib/firestore/companies";
import type { Company } from "@/app/types";

function CompaniesPageContent() {
  const { profile } = useUserProfile();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  const load = async () => {
    setLoading(true);
    const data = await listCompanies();
    setCompanies(data);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);
    setError("");
    try {
      await createCompany({
        name,
        address,
        contactEmail,
        contactPhone,
        createdBy: profile.uid,
      });
      setName("");
      setAddress("");
      setContactEmail("");
      setContactPhone("");
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create company");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Companies</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage every finance company on the platform.
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          <FiPlus /> Add Company
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-6 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Company Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-ring/30 focus:border-ring focus:ring-2"
                placeholder="e.g. Sharma Finance"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Contact Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-ring/30 focus:border-ring focus:ring-2"
                placeholder="contact@company.com"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Contact Phone
              </label>
              <input
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-ring/30 focus:border-ring focus:ring-2"
                placeholder="+91 98765 43210"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Address
              </label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-ring/30 focus:border-ring focus:ring-2"
                placeholder="City, State"
              />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {submitting ? "Creating…" : "Create Company"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-border px-4 py-2 text-sm text-foreground hover:bg-accent/40"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-muted-foreground">Loading companies…</p>
        ) : companies.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">
            No companies yet. Click "Add Company" to create the first one.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Contact</th>
                <th className="px-6 py-3 font-medium">Admin Assigned</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {companies.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0">
                  <td className="px-6 py-3 font-medium text-foreground">{c.name}</td>
                  <td className="px-6 py-3 text-muted-foreground">
                    {c.contactEmail || c.contactPhone || "—"}
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">
                    {c.companyAdminId ? "Yes" : "Not assigned"}
                  </td>
                  <td className="px-6 py-3">
                    <span
                      className={
                        c.isActive
                          ? "rounded-full bg-green-500/10 px-2 py-0.5 text-xs text-green-600"
                          : "rounded-full bg-red-500/10 px-2 py-0.5 text-xs text-red-600"
                      }
                    >
                      {c.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <Link
                      href={`/dashboard/companies/${c.id}`}
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      Manage <FiChevronRight />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function CompaniesPage() {
  return (
    <RoleGuard allowedRoles={["super_admin"]}>
      <CompaniesPageContent />
    </RoleGuard>
  );
}