"use client";
import {
  FiHome,
  FiUsers,
  FiDollarSign,
  FiFileText,
  FiBarChart2,
  FiPackage,
  FiUserPlus,
  FiShield,
} from "react-icons/fi";
import Link from "next/link";

import { useAuth } from "../hook/useAuth";
import { useUserProfile } from "../context/UserProfileContext";
import { BiBuilding } from "react-icons/bi";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: string[];
}

export function AppSidebar() {
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading } = useUserProfile();
  const loading = authLoading || profileLoading;

  const navItems: NavItem[] = [
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: FiHome,
      roles: ["user", "company_admin", "super_admin"],
    },
    {
      title: "Customers",
      href: "/dashboard/customers",
      icon: FiUsers,
      roles: ["company_admin", "super_admin"],
    },
    {
      title: "Loans",
      href: "/dashboard/loans",
      icon: FiDollarSign,
      roles: ["company_admin", "super_admin"],
    },
    {
      title: "Repayments",
      href: "/dashboard/repayments",
      icon: FiFileText,
      roles: ["company_admin", "super_admin"],
    },
    {
      title: "Analytics",
      href: "/dashboard/analytics",
      icon: FiBarChart2,
      roles: ["super_admin"],
    },
    {
      title: "Manage Team",
      href: "/dashboard/team",
      icon: FiUsers,
      roles: ["company_admin"],
    },
    {
      title: "Create Admins",
      href: "/dashboard/admins",
      icon: FiUserPlus,
      roles: ["super_admin"],
    },
    {
      title: "Role Management",
      href: "/dashboard/users",
      icon: FiShield,
      roles: ["super_admin"],
    },
    {
      title: "Companies",
      href: "/dashboard/companies",
      icon: BiBuilding,
      roles: ["super_admin"],
    },
  ];

  const role = profile?.role;

  // Only show sidebar if user is loaded
  if (loading || !user) {
    return null;
  }

  const visibleItems = navItems.filter(
    (item) => role && item.roles.includes(role)
  );

  return (
    <aside className="flex flex-col w-64 bg-gray-800 text-gray-100 min-h-screen">
      <div className="flex items-center gap-2 px-4 py-4 border-b border-gray-700">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-semibold text-lg"
        >
          <FiPackage className="h-6 w-6" />
          <span>Finance Tracker</span>
        </Link>
      </div>

      <nav className="flex-1 px-2 py-4">
        <ul className="space-y-1">
          {visibleItems.map(({ title, href, icon: Icon }) => (
            <li key={title}>
              <Link
                href={href}
                className="flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-700 transition-colors"
              >
                <Icon className="h-4 w-4" />
                {title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
