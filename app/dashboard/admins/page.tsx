"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/hook/useAuth";
import { getCompanies, type Company } from "@/app/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/app/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { FiMail, FiCheck } from "react-icons/fi";
import { BiBuilding } from "react-icons/bi";

export default function CreateAdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Redirect if not authorized - Only super_admin
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }

    if (!loading && user && user.role !== "super_admin") {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  // Load companies
  useEffect(() => {
    if (!user || user.role !== "super_admin") return;

    const loadCompanies = async () => {
      try {
        setLoadingData(true);
        setError("");
        const allCompanies = await getCompanies();
        setCompanies(allCompanies);
        if (allCompanies.length > 0) {
          setSelectedCompanyId(allCompanies[0].id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load companies");
      } finally {
        setLoadingData(false);
      }
    };

    loadCompanies();
  }, [user]);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password || !selectedCompanyId) {
      setError("All fields are required");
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

      // Create Firestore user document with company_admin role
      await setDoc(doc(db, "users", newUser.uid), {
        email: newUser.email,
        role: "company_admin",
        companyId: selectedCompanyId,
      });

      setSuccessMessage(
        `✓ Company Admin created successfully!\nEmail: ${email}\nCompany: ${companies.find(c => c.id === selectedCompanyId)?.name}`
      );

      // Reset form
      setEmail("");
      setPassword("");
      setSelectedCompanyId(companies[0]?.id || "");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create admin";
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

  if (!user || user.role !== "super_admin") {
    return null;
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Create Company Admin
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Super Admin Only - Create company admin accounts for managing companies
        </p>
      </div>

      <div className="rounded-lg border border-border bg-card p-6">
        {successMessage && (
          <div className="mb-6 rounded-md border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900 whitespace-pre-line">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <form onSubmit={handleCreateAdmin} className="space-y-4">
          {/* Email */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Email Address
            </label>
            <div className="relative">
              <FiMail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-3 text-sm text-foreground outline-none ring-ring/30 transition focus:border-ring focus:ring-2"
                placeholder="admin@company.com"
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              This email will be the login credential
            </p>
          </div>

          {/* Password */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-input bg-background py-2.5 px-3 text-sm text-foreground outline-none ring-ring/30 transition focus:border-ring focus:ring-2"
              placeholder="••••••••"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Minimum 6 characters
            </p>
          </div>

          {/* Company Selection */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Assign to Company
            </label>
            <div className="relative">
              <BiBuilding className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <select
                value={selectedCompanyId}
                onChange={(e) => setSelectedCompanyId(e.target.value)}
                className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-3 text-sm text-foreground outline-none ring-ring/30 transition focus:border-ring focus:ring-2"
              >
                <option value="">Select a company...</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </div>
            {companies.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                ⚠️ No companies found. Create a company first in the Companies section.
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isCreating || companies.length === 0}
            className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isCreating ? (
              <>
                <span>Creating…</span>
              </>
            ) : (
              <>
                <FiCheck className="h-4 w-4" />
                <span>Create Company Admin</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Info Box */}
      <div className="mt-6 rounded-md border border-blue-300 bg-blue-50 p-4 text-sm text-blue-900">
        <p className="font-semibold mb-2">What happens next:</p>
        <ul className="space-y-1 text-xs">
          <li>✓ Company admin account created with provided email</li>
          <li>✓ Admin gets assigned to the selected company</li>
          <li>✓ Admin can login and create users for their company</li>
          <li>✓ Admin can see users in their company</li>
          <li>✗ Admin cannot change roles (only Super Admin can)</li>
        </ul>
      </div>
    </div>
  );
}
