"use client";

import { useEffect, useState, type FormEvent } from "react";
import { FiPlus } from "react-icons/fi";
import { RoleGuard } from "@/app/components/RoleGuard";
import { useUserProfile } from "@/app/context/UserProfileContext";
import { listCompanyUsers, updateUserProfile } from "@/app/lib/firestore/users";
import { callAdminApi } from "@/app/lib/apiClient";
import type { UserProfile } from "@/app/types";

interface CreateTeamUserResponse {
  uid: string;
  email: string;
  tempPassword: string;
}

function TeamManagementContent() {
  const { profile } = useUserProfile();
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<CreateTeamUserResponse | null>(null);

  const load = async () => {
    if (!profile?.companyId) return;
    setLoading(true);
    const data = await listCompanyUsers(profile.companyId);
    setMembers(data);
    setLoading(false);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.companyId]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setCreated(null);
    try {
      const result = await callAdminApi<CreateTeamUserResponse>(
        "/api/admin/create-team-user",
        { name, email }
      );
      setCreated(result);
      setName("");
      setEmail("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (member: UserProfile) => {
    await updateUserProfile(member.uid, { isActive: !member.isActive });
    await load();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Team</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Loan officers and staff in your company.
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          <FiPlus /> Add Team Member
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-6 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-ring/30 focus:border-ring focus:ring-2"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-ring/30 focus:border-ring focus:ring-2"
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
              {submitting ? "Creating…" : "Create Team Member"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-border px-4 py-2 text-sm text-foreground hover:bg-accent/40"
            >
              Cancel
            </button>
          </div>

          {created && (
            <div className="rounded-md border border-border bg-accent/20 p-4 text-sm">
              <p className="font-medium text-foreground">Account created.</p>
              <p className="mt-1 text-muted-foreground">
                Share these credentials securely — shown only once:
              </p>
              <p className="mt-2 font-mono text-foreground">Email: {created.email}</p>
              <p className="font-mono text-foreground">Temp Password: {created.tempPassword}</p>
            </div>
          )}
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-muted-foreground">Loading team…</p>
        ) : members.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">
            No team members yet. Click "Add Team Member" to create the first one.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Email</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.uid} className="border-b border-border last:border-0">
                  <td className="px-6 py-3 font-medium text-foreground">{m.name}</td>
                  <td className="px-6 py-3 text-muted-foreground">{m.email}</td>
                  <td className="px-6 py-3">
                    <span
                      className={
                        m.isActive
                          ? "rounded-full bg-green-500/10 px-2 py-0.5 text-xs text-green-600"
                          : "rounded-full bg-red-500/10 px-2 py-0.5 text-xs text-red-600"
                      }
                    >
                      {m.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button
                      onClick={() => toggleActive(m)}
                      className="text-sm text-primary hover:underline"
                    >
                      {m.isActive ? "Deactivate" : "Activate"}
                    </button>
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

export default function TeamManagementPage() {
  return (
    <RoleGuard allowedRoles={["company_admin"]}>
      <TeamManagementContent />
    </RoleGuard>
  );
}