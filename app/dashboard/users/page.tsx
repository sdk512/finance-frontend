"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/hook/useAuth";
import { getAllUsers, type AppUser, type Role } from "@/app/lib/firebase";
import { FiEdit2 } from "react-icons/fi";
import { db } from "@/app/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";

type RoleOption = "user" | "company_admin" | "super_admin";

export default function UsersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState("");
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingRole, setEditingRole] = useState<RoleOption>("user");
  const [isSaving, setIsSaving] = useState(false);

  // Redirect if not authorized - Only super_admin can view this page
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }

    if (!loading && user && user.role !== "super_admin") {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  // Load all users (super_admin only)
  useEffect(() => {
    if (!user || user.role !== "super_admin") return;

    const loadUsers = async () => {
      try {
        setLoadingUsers(true);
        setError("");
        const allUsers = await getAllUsers();
        setUsers(allUsers);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load users");
      } finally {
        setLoadingUsers(false);
      }
    };

    loadUsers();
  }, [user]);

  const handleEditRole = (userId: string, currentRole: Role) => {
    setEditingUserId(userId);
    setEditingRole(currentRole as RoleOption);
  };

  const handleSaveRole = async () => {
    if (!editingUserId) return;

    setIsSaving(true);
    try {
      const userRef = doc(db, "users", editingUserId);
      await updateDoc(userRef, { role: editingRole });

      // Update local state
      setUsers((prev) =>
        prev.map((u) =>
          u.uid === editingUserId ? { ...u, role: editingRole as Role } : u
        )
      );

      setEditingUserId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
  };

  if (loading || loadingUsers) {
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
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Role Management
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Super Admin Only - Assign roles to all users across the platform
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="rounded-lg border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left font-semibold">Email</th>
                <th className="px-6 py-3 text-left font-semibold">Company</th>
                <th className="px-6 py-3 text-left font-semibold">Current Role</th>
                <th className="px-6 py-3 text-left font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((appUser) => (
                  <tr key={appUser.uid} className="hover:bg-muted/50">
                    <td className="px-6 py-4">{appUser.email}</td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {appUser.companyId ? appUser.companyId : "—"}
                    </td>
                    <td className="px-6 py-4">
                      {editingUserId === appUser.uid ? (
                        <select
                          value={editingRole}
                          onChange={(e) => setEditingRole(e.target.value as RoleOption)}
                          className="rounded border border-input bg-background px-2 py-1 text-sm"
                        >
                          <option value="user">User</option>
                          <option value="company_admin">Company Admin</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                      ) : (
                        <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                          {appUser.role === "super_admin"
                            ? "Super Admin"
                            : appUser.role === "company_admin"
                              ? "Company Admin"
                              : "User"}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {editingUserId === appUser.uid ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={handleSaveRole}
                            disabled={isSaving}
                            className="rounded bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                          >
                            Save
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            disabled={isSaving}
                            className="rounded border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted disabled:opacity-60"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleEditRole(appUser.uid, appUser.role)}
                          className="inline-flex items-center gap-1 rounded border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted"
                        >
                          <FiEdit2 className="h-3 w-3" />
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 rounded-md border border-blue-300 bg-blue-50 p-4 text-sm text-blue-900">
        <strong>Super Admin Access:</strong> You can assign any role (User, Company Admin, Super Admin) to any user across all companies. Use with caution.
      </div>
    </div>
  );
}
