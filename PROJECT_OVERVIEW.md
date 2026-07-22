# Project Overview

## What this is
A multi-tenant SaaS platform for finance companies and individual financiers to
manage customer loans, track daily repayments, and monitor collections. Each
financier (company) operates in an isolated tenant — they can only ever see
their own data.

## Who uses it
Three roles, strictly hierarchical:

| Role | Scope | Can do |
|---|---|---|
| `super_admin` | Global (platform owner) | Create/manage companies, assign a Company Admin to each |
| `company_admin` | One company | Manage `user` (staff) accounts within their own company |
| `user` | One company | Add/manage customers, create loans, record daily repayments |

There is **no self-registration**. Every account is provisioned by an admin
above it in the hierarchy (see `AUTHENTICATION.md`).

## Current status
Modules completed so far, in build order:

1. ✅ **Core architecture** — types, Firestore/Storage security rules, role
   context (`UserProfileContext`), `RoleGuard`, dashboard shell with
   role-aware sidebar.
2. ✅ **Company management** — `super_admin` creates companies and provisions a
   Company Admin account for each (server-side, via Firebase Admin SDK).
3. ✅ **Team management** — `company_admin` provisions `user` accounts scoped
   to their own company only.
4. ✅ **Customer management** — `user` onboards customers with guarantor
   details and Aadhaar/PAN/other document uploads (Firebase Storage).
5. ⏳ **Loan management** — not yet built. Will implement the
   disbursement/deduction table from `BUSINESS_REQUIREMENTS.md`.
6. ⏳ **Repayment tracking** — not yet built. Daily paid/missed tracking,
   penalty calculation, progress bar per customer.
7. ⏳ **Summary dashboards & CSV export** — not yet built.

## Source of truth for requirements
The original feature spec (customer fields, loan calculation table, cost
estimates, role permission table) is preserved verbatim in
`BUSINESS_REQUIREMENTS.md`. When in doubt about *what* a feature should do,
that file — not this one — is authoritative.

## How this project is being built
Feature-by-feature, not all at once. Each module is fully wired (UI +
Firestore/Storage rules + API routes where needed) and confirmed working
before the next one starts. See `AI_RULES.md` before making changes.