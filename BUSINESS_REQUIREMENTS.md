# Business Requirements

Source: original client spec ("Finance Loan Repayment Tracker – Admin
Dashboard"). This file is the authoritative reference for *what* the product
must do. Implementation details belong in the other docs.

## 1. Customer Management
- Fields: Customer Name, Address, Mobile Number.
- Guarantor: Name, Address, Mobile Number.
- Loan fields captured per loan (see §7): Loan Amount, Interest Amount, EMI
  (₹/day), monthly interest rate (auto-calculated), duration (30/50/60 days or
  custom), Loan Taken Date, Start Date, End Date.
- Daily repayment auto-calculated from loan terms.
- Document upload: Aadhaar Card, PAN Card, other supporting documents.

## 2. Daily Repayment Tracker
- Status per day: Paid / Missed-Pending.
- Late payment penalty calculation.
- Manual update of payment status by the `user` role.
- Visual progress bar per customer showing repayment progress.

## 3. Data Storage
- All data in Firestore (see `FIRESTORE_SCHEMA.md`), real-time sync across
  sessions/devices, persistent and secure.

## 4. Summary Dashboard (not yet built)
KPIs required:
- Total Loan Amount Disbursed
- Interest Expected vs. Interest Collected
- Repayments Paid vs. Pending
- Profit Earned (based on deductions)

## 5. CSV Export (not yet built)
One-click download of:
- Customer Details
- Repayment History
- Financial Summaries (including payment status and outstanding balances)

## 6. Deployment
- Hosted on the client's infrastructure (originally scoped as AWS EC2/S3 +
  RDS in the client's draft spec; **actual implementation uses Firebase**
  — Firestore + Firebase Storage + Firebase Auth — see `ARCHITECTURE.md` for
  why, since this is what's actually wired up).

## 7. Loan Calculation Logic — Disbursement/Deduction Table
This is the exact reference table the loan module must reproduce. `Rate ×
Days` is the daily EMI × duration, which always equals the Total Repayable
(Loan Amount). The Disbursed Amount is what the customer actually receives
after the platform's deduction is taken up front.

| Loan Amount | Rate × Days | Total Repayable | Disbursed Amount | Deduction |
|---|---|---|---|---|
| ₹10,000 | 200 × 50 | ₹10,000 | ₹8,500 | ₹1,500 |
| ₹20,000 | 400 × 50 | ₹20,000 | ₹17,000 | ₹3,000 |
| ₹30,000 | 300 × 100 | ₹30,000 | ₹25,500 | ₹4,500 |
| ₹40,000 | 400 × 100 | ₹40,000 | ₹35,200 | ₹4,800 |
| ₹50,000 | 500 × 100 | ₹50,000 | ₹44,000 | ₹6,000 |
| ₹60,000 | 600 × 100 | ₹60,000 | ₹52,800 | ₹7,200 |
| ₹70,000 | 700 × 100 | ₹70,000 | ₹61,600 | ₹8,400 |
| ₹75,000 | 750 × 100 | ₹75,000 | ₹66,000 | ₹9,000 |
| ₹80,000 | 800 × 100 | ₹80,000 | ₹70,400 | ₹9,600 |
| ₹90,000 | 900 × 100 | ₹90,000 | ₹79,200 | ₹10,800 |
| ₹100,000 | 1000 × 100 | ₹100,000 | ₹88,000 | ₹12,000 |

**Observed pattern** (needed for the "custom" duration case, which isn't in
the table): deduction percentage is not constant — it ranges roughly 12–15%
of loan amount and grows with duration/amount. The loan module (Module 5)
should implement this as a **configurable deduction rate**, entered by the
`user` at loan-creation time (defaulting to a rate consistent with the
closest table row), rather than a hardcoded formula — because a single
formula does not exactly reproduce every row above. Confirm with the
business owner whether the actual rule is table-driven (lookup) or a
per-company configurable percentage before hardcoding logic.

## 8. Roles & Permissions (authoritative table)

| Role | Level | Manage companies? | Manage users? | Manage customers & loans? |
|---|---|---|---|---|
| Application Admin | Global | ✅ Yes | ✅ Yes (all) | ❌ No |
| Company Admin | Per-company | ❌ No | ✅ Yes (own company) | ❌ No |
| User | Per-company | ❌ No | ❌ No | ✅ Yes (own company only) |

## 9. Mobile Responsiveness
Fully responsive UI — usable on mobile, tablet, and desktop.

## 10. Out of scope / not carried into implementation
The original spec's AWS-specific deployment section and INR cost-estimation
tables were planning material for a different infra decision (AWS
RDS/EC2/S3) and are **not** requirements the app itself must satisfy — actual
infrastructure is Firebase-based. Kept here only for historical record; do
not treat as implementation instructions.