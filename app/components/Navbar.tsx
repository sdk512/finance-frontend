"use client";
import { FiLogOut, FiTrendingUp } from "react-icons/fi";
import { useAuth } from "@/app/hook/useAuth";
import { useUserProfile } from "@/app/context/UserProfileContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

const roleLabel: Record<string, string> = {
  super_admin: "Super Admin",
  company_admin: "Company Admin",
  user: "User",
};

export function Navbar() {
  const { user, logout } = useAuth();
  const { profile } = useUserProfile();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <header className="border-b bg-card/60 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">

        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <FiTrendingUp />
          <span>Finance Tracker</span>
        </Link>

        {/* User Section */}
        {user && (
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-medium">{user.email}</div>
              <div className="text-xs text-muted-foreground">
                {profile ? roleLabel[profile.role] : ""}
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 border rounded"
            >
              <FiLogOut /> Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}