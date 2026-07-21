"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/hook/useAuth";
import { getUsersByCompany } from "@/app/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db, type AppUser } from "@/app/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { FiMail, FiUsers, FiCheck } from "react-icons/fi";

export default function TeamPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [teamMembers, setTeamMembers] = useState<AppUser[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Redirect if not authorized - Only company_admin
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }

    if (!loading && user && user.role !== "company_admin") {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  // Load team members
  useEffect(() => {
    if (!user || user.role !== "company_admin" || !user.companyId) return;

    const loadTeam = async () => {
      try {
        setLoadingData(true);
        setError("");
        const members = await getUsersByCompany(user.companyId!);
        setTeamMembers(members);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load team members");
      } finally {
        setLoadingData(false);
      }
    };

    loadTeam();
  }, [user]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsCreating(true);
    setError("");
    setSuccessMessage("");

    try {
      // Create Firebase Auth user
      const userCred = await createUserWithEmailAndPassword(auth, email, password);
      const newUser = userCred.user;

      // Create Firestore user document with user role
      await setDoc(doc(db, "users", newUser.uid), {
        email: newUser.email,
        role: "user",
        companyId: user?.companyId || null,
      });

      // Add to local list
      setTeamMembers((prev) => [
        ...prev,
        {
          uid: newUser.uid,
          email: newUser.email ?? email,
          role: "user",
          companyId: user?.companyId,
        },
      ]);

      setSuccessMessage(`✓ User "${email}" has been created and added to your team!`);

      // Reset form
      setEmail("");
      setPassword("");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create user";
      setError(errorMessage.replace("Firebase: ", ""));
    } finally {
      setIsCreating(false);
    }
  };

  if (loading || loadingData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-sm text-muted-foreground">Loading…</div>
      </div>
    );
  }

  if (!user || user.role !== "company_admin") {
    return null;
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Manage Team
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Company Admin - Create and manage users in your company
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Create User Form */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground flex items-center gap-2">
            <FiCheck className="h-5 w-5" />
            Add New User
          </h2>

          {successMessage && (
            <div className="mb-4 rounded-md border border-green-300 bg-green-50 px-3 py-2 text-xs text-green-900">
              {successMessage}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleCreateUser} className="space-y-3">
            {/* Email */}
            <div>
              <label className="mb-1 block text-xs font-medium text-foreground">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-input bg-background py-2 pl-10 pr-3 text-sm text-foreground outline-none ring-ring/30 transition focus:border-ring focus:ring-2"
                  placeholder="user@company.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-1 block text-xs font-medium text-foreground">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-input bg-background py-2 px-3 text-sm text-foreground outline-none ring-ring/30 transition focus:border-ring focus:ring-2"
                placeholder="••••••••"
              />
              <p className="mt-0.5 text-xs text-muted-foreground">Min 6 characters</p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isCreating}
              className="w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isCreating ? (
                <>
                  <span>Creating…</span>
                </>
              ) : (
                <>
                  <FiCheck className="h-4 w-4" />
                  <span>Create User</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-4 rounded-md border border-blue-300 bg-blue-50 p-3 text-xs text-blue-900">
            <p className="font-semibold mb-1">Note:</p>
            <ul className="space-y-0.5">
              <li>✓ Users will have &quot;User&quot; role</li>
              <li>✓ Assigned to your company</li>
              <li>✗ Cannot change roles</li>
            </ul>
          </div>
        </div>

        {/* Team Members List */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground flex items-center gap-2">
            <FiUsers className="h-5 w-5" />
            Team Members ({teamMembers.length})
          </h2>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {teamMembers.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No team members yet. Create one using the form on the left.
              </p>
            ) : (
              teamMembers.map((member) => (
                <div
                  key={member.uid}
                  className="flex items-center justify-between rounded-md border border-border bg-muted/50 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground truncate">
                      {member.email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {member.role === "company_admin" ? "Admin" : "User"}
                    </p>
                  </div>
                  <span className="inline-block rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary whitespace-nowrap ml-2">
                    {member.role === "company_admin" ? "Admin" : "User"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="mt-6 rounded-md border border-blue-300 bg-blue-50 p-4 text-sm text-blue-900">
        <p className="font-semibold mb-2">Company Admin Capabilities:</p>
        <ul className="space-y-1 text-xs">
          <li>✓ Create new users for your company</li>
          <li>✓ View all users in your company</li>
          <li>✓ Access company features (Customers, Loans, Repayments)</li>
          <li>✗ Cannot create company admins (only Super Admin can)</li>
          <li>✗ Cannot change user roles (only Super Admin can)</li>
          <li>✗ Cannot create other companies</li>
        </ul>
      </div>
    </div>
  );
}
