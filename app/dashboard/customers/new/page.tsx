"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { RoleGuard } from "@/app/components/RoleGuard";
import { useUserProfile } from "@/app/context/UserProfileContext";
import { newCustomerId, createCustomer } from "@/app/lib/firestore/customers";
import { uploadCustomerDocument } from "@/app/lib/storage";
import type { CustomerDocuments } from "@/app/types";

function NewCustomerContent() {
  const { profile } = useUserProfile();
  const router = useRouter();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [mobile, setMobile] = useState("");
  const [guarantorName, setGuarantorName] = useState("");
  const [guarantorAddress, setGuarantorAddress] = useState("");
  const [guarantorMobile, setGuarantorMobile] = useState("");

  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
  const [panFile, setPanFile] = useState<File | null>(null);
  const [otherFiles, setOtherFiles] = useState<File[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState<"idle" | "uploading" | "saving">("idle");
  const [error, setError] = useState("");

  const handleOtherFilesChange = (e: ChangeEvent<HTMLInputElement>) => {
    setOtherFiles(e.target.files ? Array.from(e.target.files) : []);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile?.companyId) return;
    setSubmitting(true);
    setError("");

    try {
      const customerId = newCustomerId();

      // Upload documents first (if provided) — storage rules check the
      // uploader's companyId matches the path, which it will since we're
      // using profile.companyId here.
      setStep("uploading");
      const documents: CustomerDocuments = {};

      if (aadhaarFile) {
        documents.aadhaarUrl = await uploadCustomerDocument(
          profile.companyId,
          customerId,
          "aadhaar",
          aadhaarFile
        );
      }
      if (panFile) {
        documents.panUrl = await uploadCustomerDocument(
          profile.companyId,
          customerId,
          "pan",
          panFile
        );
      }
      if (otherFiles.length > 0) {
        documents.otherUrls = await Promise.all(
          otherFiles.map((f) =>
            uploadCustomerDocument(profile.companyId!, customerId, "other", f)
          )
        );
      }

      setStep("saving");
      await createCustomer(customerId, {
        companyId: profile.companyId,
        name,
        address,
        mobile,
        guarantorName,
        guarantorAddress,
        guarantorMobile,
        documents,
        createdBy: profile.uid,
      });

      router.push(`/dashboard/customers/${customerId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create customer");
    } finally {
      setSubmitting(false);
      setStep("idle");
    }
  };

  return (
    <div className="max-w-2xl">
      <button
        onClick={() => router.push("/dashboard/customers")}
        className="mb-4 text-sm text-muted-foreground hover:underline"
      >
        ← Back to Customers
      </button>

      <h1 className="mb-6 text-2xl font-semibold text-foreground">Add Customer</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-base font-medium text-foreground">Customer Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name" value={name} onChange={setName} required />
            <Field label="Mobile Number" value={mobile} onChange={setMobile} required />
            <div className="sm:col-span-2">
              <Field label="Address" value={address} onChange={setAddress} required />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-base font-medium text-foreground">Guarantor Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Guarantor Name" value={guarantorName} onChange={setGuarantorName} required />
            <Field
              label="Guarantor Mobile"
              value={guarantorMobile}
              onChange={setGuarantorMobile}
              required
            />
            <div className="sm:col-span-2">
              <Field
                label="Guarantor Address"
                value={guarantorAddress}
                onChange={setGuarantorAddress}
                required
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-base font-medium text-foreground">Documents</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Aadhaar Card
              </label>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => setAadhaarFile(e.target.files?.[0] ?? null)}
                className="w-full text-sm text-muted-foreground"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                PAN Card
              </label>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => setPanFile(e.target.files?.[0] ?? null)}
                className="w-full text-sm text-muted-foreground"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Other Supporting Documents (optional, multiple allowed)
              </label>
              <input
                type="file"
                multiple
                accept="image/*,application/pdf"
                onChange={handleOtherFilesChange}
                className="w-full text-sm text-muted-foreground"
              />
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {step === "uploading"
            ? "Uploading documents…"
            : step === "saving"
              ? "Saving customer…"
              : "Save Customer"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
      <input
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none ring-ring/30 focus:border-ring focus:ring-2"
      />
    </div>
  );
}

export default function NewCustomerPage() {
  return (
    <RoleGuard allowedRoles={["user"]}>
      <NewCustomerContent />
    </RoleGuard>
  );
}