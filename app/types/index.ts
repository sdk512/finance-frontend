import type { Timestamp } from "firebase/firestore";

/**
 * Three-tier role system as defined in the project spec:
 * - super_admin:      Global. Manages companies & assigns company admins.
 * - company_admin:  Per-company. Manages users within their own company.
 * - user:           Per-company. Manages customers & loans.
 */
export type UserRole = "super_admin" | "company_admin" | "user";

export interface Company {
  id: string;
  name: string;
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  companyAdminId?: string | null;
  isActive: boolean;
  createdAt: Timestamp;
  createdBy: string; // uid of super_admin who created it
}

export interface UserProfile {
  uid: string; // matches Firebase Auth uid, also the Firestore doc id
  email: string;
  name: string;
  role: UserRole;
  companyId: string | null; // null only for super_admin
  isActive: boolean;
  createdAt: Timestamp;
  createdBy: string; // uid of the admin who created this account
}

export interface CustomerDocuments {
  aadhaarUrl?: string;
  panUrl?: string;
  otherUrls?: string[];
}

export interface Customer {
  id: string;
  companyId: string;
  name: string;
  address: string;
  mobile: string;
  guarantorName: string;
  guarantorAddress: string;
  guarantorMobile: string;
  documents: CustomerDocuments;
  isActive: boolean;
  createdAt: Timestamp;
  createdBy: string;
}

export type LoanStatus = "active" | "closed" | "defaulted";

export interface Loan {
  id: string;
  companyId: string;
  customerId: string;
  loanAmount: number; // total repayable amount
  interestAmount: number;
  disbursedAmount: number; // amount actually handed to customer
  deduction: number; // loanAmount - disbursedAmount
  emiPerDay: number;
  interestRateMonthly: number;
  durationDays: number; // 30, 50, 60, or custom
  loanTakenDate: Timestamp;
  startDate: Timestamp;
  endDate: Timestamp;
  status: LoanStatus;
  totalPaid: number;
  totalPending: number;
  createdAt: Timestamp;
  createdBy: string;
}

export type RepaymentStatus = "paid" | "missed" | "partial";

export interface Repayment {
  id: string;
  loanId: string;
  companyId: string;
  customerId: string;
  date: Timestamp;
  amountDue: number;
  amountPaid: number;
  penalty: number;
  status: RepaymentStatus;
  updatedBy: string;
  updatedAt: Timestamp;
}
