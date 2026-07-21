"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FiPlus, FiBriefcase, FiUsers } from "react-icons/fi";
import { useAuth } from "@/app/hook/useAuth";
import {
  getCompanies,
  createCompany,
  getUsersByCompany,
  createUserDoc,
  type Company,
  type AppUser,
} from "@/app/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/app/lib/firebase";


export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-sm text-muted-foreground">Loading…</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as{" "}
            <span className="font-medium text-foreground">{user.email}</span>
          </p>
        </div>

        {user.role === "super_admin" && <SuperAdminView />}
        {user.role === "company_admin" && (
          <CompanyAdminView companyId={user.companyId} />
        )}
        {user.role === "user" && <UserView />}
      </main>
    </div>
  );
}

// ---------- Super Admin ----------
function SuperAdminView() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getCompanies()
      .then(setCompanies)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setError("");

    try {
      const c = await createCompany(name.trim());
      setCompanies((prev) => [...prev, c]);
      setName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create company");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<FiBriefcase />}
        title="Companies"
        subtitle="Manage tenants on the platform"
        badge="Super Admin"
      />

      <form
        onSubmit={handleCreate}
        className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New company name"
          className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
        />
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
        >
          <FiPlus /> {creating ? "Creating…" : "Create company"}
        </button>
      </form>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-border bg-card shadow-sm">
        {loading ? (
          <div className="p-6 text-sm text-muted-foreground">Loading companies…</div>
        ) : companies.length === 0 ? (
          <div className="p-6 text-sm text-muted-foreground">No companies yet.</div>
        ) : (
          <ul className="divide-y divide-border">
            {companies.map((c) => (
              <li key={c.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <div className="font-medium text-foreground">{c.name}</div>
                  <div className="text-xs text-muted-foreground">ID: {c.id}</div>
                </div>
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
                  Active
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------- Company Admin ----------
function CompanyAdminView({ companyId }: { companyId?: string }) {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (!companyId) {
      setLoading(false);
      return;
    }

    getUsersByCompany(companyId)
      .then(setUsers)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [companyId]);

  if (!companyId) {
    return (
      <Card>
        <h2 className="text-lg font-semibold text-foreground">
          Company Admin Dashboard
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your account is not linked to a company yet. Contact a super admin.
        </p>
      </Card>
    );
  }

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setCreating(true);

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);

      await createUserDoc({
        uid: cred.user.uid,
        email,
        role: "user",
        companyId,
      });

      setUsers((prev) => [
        ...prev,
        { uid: cred.user.uid, email, role: "user", companyId },
      ]);

      setEmail("");
      setPassword("");
      setInfo("User created. Note: you may need to re-login as admin.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add user");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<FiUsers />}
        title="Company Admin Dashboard"
        subtitle={`Managing users for company ${companyId}`}
        badge="Company Admin"
      />

      <form
        onSubmit={handleAddUser}
        className="grid gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:grid-cols-[1fr_1fr_auto]"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="user@email.com"
          className="rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
        />
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Temporary password"
          className="rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
        />
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
        >
          <FiPlus /> {creating ? "Adding…" : "Add user"}
        </button>
      </form>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}
      {info && (
        <div className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground">
          {info}
        </div>
      )}

      <div className="rounded-xl border border-border bg-card shadow-sm">
        {loading ? (
          <div className="p-6 text-sm text-muted-foreground">Loading users…</div>
        ) : users.length === 0 ? (
          <div className="p-6 text-sm text-muted-foreground">No users yet.</div>
        ) : (
          <ul className="divide-y divide-border">
            {users.map((u) => (
              <li key={u.uid} className="flex items-center justify-between px-5 py-3">
                <div>
                  <div className="font-medium text-foreground">{u.email}</div>
                  <div className="text-xs text-muted-foreground">{u.role}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------- User ----------
function UserView() {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-foreground">User Dashboard</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Welcome! Your finance tools will appear here.
      </p>
    </Card>
  );
}

// ---------- Shared ----------
function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
      {children}
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  subtitle,
  badge,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge: string;
}) {
  return (
    <div className="flex items-start justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          {icon}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
        {badge}
      </span>
    </div>
  );
}