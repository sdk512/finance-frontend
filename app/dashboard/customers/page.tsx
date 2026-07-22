"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiPlus, FiChevronRight } from "react-icons/fi";
import { RoleGuard } from "@/app/components/RoleGuard";
import { useUserProfile } from "@/app/context/UserProfileContext";
import { listCustomers } from "@/app/lib/firestore/customers";
import type { Customer } from "@/app/types";

function CustomersListContent() {
  const { profile } = useUserProfile();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!profile?.companyId) return;
      setLoading(true);
      const data = await listCustomers(profile.companyId);
      setCustomers(data);
      setLoading(false);
    };
    void load();
  }, [profile?.companyId]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Customers</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Everyone you've onboarded for loans.
          </p>
        </div>
        <Link
          href="/dashboard/customers/new"
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          <FiPlus /> Add Customer
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-muted-foreground">Loading customers…</p>
        ) : customers.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">
            No customers yet. Click "Add Customer" to onboard the first one.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Mobile</th>
                <th className="px-6 py-3 font-medium">Guarantor</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0">
                  <td className="px-6 py-3 font-medium text-foreground">{c.name}</td>
                  <td className="px-6 py-3 text-muted-foreground">{c.mobile}</td>
                  <td className="px-6 py-3 text-muted-foreground">{c.guarantorName}</td>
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
                      href={`/dashboard/customers/${c.id}`}
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      View <FiChevronRight />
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

export default function CustomersListPage() {
  return (
    <RoleGuard allowedRoles={["user"]}>
      <CustomersListContent />
    </RoleGuard>
  );
}