"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FiFileText, FiExternalLink } from "react-icons/fi";
import { RoleGuard } from "@/app/components/RoleGuard";
import { getCustomer, updateCustomer } from "@/app/lib/firestore/customers";
import type { Customer } from "@/app/types";

function CustomerDetailContent() {
  const params = useParams<{ customerId: string }>();
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const data = await getCustomer(params.customerId);
    setCustomer(data);
    setLoading(false);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.customerId]);

  const toggleActive = async () => {
    if (!customer) return;
    await updateCustomer(customer.id, { isActive: !customer.isActive });
    await load();
  };

  if (loading) return <p className="text-sm text-muted-foreground">Loading…</p>;

  if (!customer) {
    return (
      <div>
        <p className="text-sm text-destructive">Customer not found.</p>
        <button
          onClick={() => router.push("/dashboard/customers")}
          className="mt-3 text-sm text-primary hover:underline"
        >
          Back to Customers
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <button
        onClick={() => router.push("/dashboard/customers")}
        className="mb-4 text-sm text-muted-foreground hover:underline"
      >
        ← Back to Customers
      </button>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">{customer.name}</h1>
        <button
          onClick={toggleActive}
          className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent/40"
        >
          {customer.isActive ? "Deactivate" : "Activate"}
        </button>
      </div>

      <div className="mb-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-base font-medium text-foreground">Customer Details</h2>
        <dl className="grid gap-4 sm:grid-cols-2 text-sm">
          <Detail label="Mobile" value={customer.mobile} />
          <Detail label="Address" value={customer.address} />
        </dl>
      </div>

      <div className="mb-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-base font-medium text-foreground">Guarantor Details</h2>
        <dl className="grid gap-4 sm:grid-cols-2 text-sm">
          <Detail label="Name" value={customer.guarantorName} />
          <Detail label="Mobile" value={customer.guarantorMobile} />
          <Detail label="Address" value={customer.guarantorAddress} />
        </dl>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-base font-medium text-foreground">Documents</h2>
        <div className="space-y-2 text-sm">
          {customer.documents.aadhaarUrl && (
            <DocLink label="Aadhaar Card" url={customer.documents.aadhaarUrl} />
          )}
          {customer.documents.panUrl && <DocLink label="PAN Card" url={customer.documents.panUrl} />}
          {customer.documents.otherUrls?.map((url, i) => (
            <DocLink key={url} label={`Other Document ${i + 1}`} url={url} />
          ))}
          {!customer.documents.aadhaarUrl &&
            !customer.documents.panUrl &&
            (!customer.documents.otherUrls || customer.documents.otherUrls.length === 0) && (
              <p className="text-muted-foreground">No documents uploaded.</p>
            )}
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-foreground">{value}</dd>
    </div>
  );
}

function DocLink({ label, url }: { label: string; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-foreground hover:bg-accent/40"
    >
      <FiFileText /> {label} <FiExternalLink className="ml-auto text-muted-foreground" />
    </a>
  );
}

export default function CustomerDetailPage() {
  return (
    <RoleGuard allowedRoles={["user"]}>
      <CustomerDetailContent />
    </RoleGuard>
  );
}