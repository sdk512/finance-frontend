# Finance Tracker

Finance Tracker is a Next.js-based finance management application for managing companies, staff users, customers, and loan-related workflows in a role-based multi-tenant setup.

## Overview

The product is designed for three roles:

- Super Admin: manages companies and assigns company admins
- Company Admin: manages team users inside their company
- User: manages customers and related operations for their company

## Current Scope

The current implementation includes:

- Authentication with Firebase Auth
- Role-based routing and access control
- Company management
- Team/user provisioning
- Customer management pages
- Dashboard shell and navigation
- Firebase Firestore and Storage integration

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Firebase Auth / Firestore / Storage
- Tailwind CSS

## Project Structure

```text
app/
  api/                  # API routes for admin flows
  components/           # Shared UI components
  context/              # Auth/profile context providers
  dashboard/            # Protected dashboard pages and layout
  hook/                 # Auth hooks
  lib/                  # Firebase and Firestore helpers
  login/                # Login page
  types/                # Shared TypeScript types
firestore.rules        # Firestore security rules
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a .env.local file in the project root with your Firebase web config values:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

If you want the admin API routes to work with Firebase Admin SDK, also add:

```env
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_PRIVATE_KEY=your_private_key
```

### 3. Run the app locally

```bash
npm run dev
```

Open http://localhost:3000

## Available Scripts

```bash
npm run dev      # start development server
npm run build    # create production build
npm run start    # start production server
npm run lint     # run ESLint
```

## Role-Based Access

| Role | Access |
| --- | --- |
| super_admin | Manage companies and admin accounts |
| company_admin | Manage team users for their company |
| user | Manage customers and company operations |

## Notes

- The app is wired for Firebase-based hosting and persistence.
- The current build is verified and working locally.
- Future work can expand the loan and repayment modules to fully match the business requirements.

