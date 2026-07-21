# System Architecture & Data Flow

## 🔄 Complete Authentication & Role Assignment Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER LOGIN                               │
└─────────────────────────────────────────────────────────────────┘
                               ↓
                    User enters email/password
                               ↓
                    Firebase authenticates user
                               ↓
        ┌────────────────────────────────────────┐
        │  loginUser() function in firebase.ts   │
        │                                        │
        │  1. Sign in with Firebase Auth         │
        │  2. Check if user doc exists           │
        │  3. If NOT: Create with role="user"    │
        │  4. Return authenticated user          │
        └────────────────────────────────────────┘
                               ↓
        ┌────────────────────────────────────────┐
        │   Auth State Listener Triggers         │
        │   (listenAuth in AuthProvider)         │
        └────────────────────────────────────────┘
                               ↓
        ┌────────────────────────────────────────┐
        │     getUserData(uid) is called         │
        │     to fetch from Firestore            │
        └────────────────────────────────────────┘
                               ↓
     ┌──────────────────────────────────────────────────┐
     │ User Object Updated in Context:                 │
     │ {                                               │
     │   uid: "user123",                              │
     │   email: "user@example.com",                   │
     │   role: "company_admin",  ← FROM FIRESTORE    │
     │   companyId: "company456"                      │
     │ }                                               │
     └──────────────────────────────────────────────────┘
                               ↓
     ┌──────────────────────────────────────────────────┐
     │        LayoutContent Component Renders          │
     │                                                  │
     │  - Shows Sidebar (AppSidebar)                   │
     │  - Shows Navbar with user email & role          │
     │  - Displays main page content                   │
     └──────────────────────────────────────────────────┘
                               ↓
     ┌──────────────────────────────────────────────────┐
     │   Sidebar Filters Nav Items by Role             │
     │                                                  │
     │   const visibleItems = navItems.filter(item =>  │
     │     role && item.roles.includes(role)           │
     │   )                                             │
     └──────────────────────────────────────────────────┘
                               ↓
        ┌────────────────────────────────────────┐
        │    User Sees Dashboard with           │
        │    Role-Appropriate Menu Items        │
        └────────────────────────────────────────┘
```

---

## 📊 Data Structure in Firestore

```
Firestore Collection: "users"
│
├─ Document: "user123" (Firebase Auth UID)
│  ├─ email: "admin@company.com"
│  ├─ role: "company_admin"
│  └─ companyId: "company456"
│
├─ Document: "user456"
│  ├─ email: "john@company.com"
│  ├─ role: "user"
│  └─ companyId: "company456"
│
└─ Document: "superuser789"
   ├─ email: "superadmin@platform.com"
   ├─ role: "super_admin"
   └─ companyId: null

Firestore Collection: "companies"
│
└─ Document: "company456"
   ├─ name: "Acme Corp"
   └─ createdAt: timestamp
```

---

## 🎭 Role-Based Navigation Flow

```
                     App Sidebar Component
                            ↓
                    Retrieve user.role
                            ↓
        ┌──────────────────┬─────────────────┐
        │                  │                 │
        ↓                  ↓                 ↓
    role="user"     role="company_admin"   role="super_admin"
        │                  │                 │
        │                  │                 │
     Show:              Show:              Show:
     ├─Dashboard        ├─Dashboard         ├─Dashboard
     │                  ├─Customers         ├─Customers
     │                  ├─Loans             ├─Loans
     │                  ├─Repayments        ├─Repayments
     │                  ├─Manage Users      ├─Analytics
     │                  │                   ├─Manage Users
     │                  │                   └─Companies
     │                  │
     └─ Navbar shows    └─ Navbar shows     └─ Navbar shows
        "User"             "Company Admin"     "Super Admin"
```

---

## 🔀 Role Assignment Flow (Admin Panel)

```
┌─────────────────────────────────────────────────────┐
│           Admin Goes to /dashboard/users             │
└─────────────────────────────────────────────────────┘
                        ↓
    ┌─────────────────────────────────────────┐
    │  Check Authorization:                   │
    │  - Must be company_admin or super_admin │
    │  - If not: redirect to /dashboard       │
    └─────────────────────────────────────────┘
                        ↓
    ┌─────────────────────────────────────────┐
    │  Load Users:                            │
    │                                         │
    │  If company_admin:                      │
    │    → getUsers by companyId              │
    │                                         │
    │  If super_admin:                        │
    │    → getAllUsers()                      │
    └─────────────────────────────────────────┘
                        ↓
    ┌─────────────────────────────────────────┐
    │  Display User Management Table:         │
    │  - Email                                │
    │  - Current Role                         │
    │  - Edit Button                          │
    └─────────────────────────────────────────┘
                        ↓
    ┌─────────────────────────────────────────┐
    │  Admin Clicks Edit on User              │
    │    ↓                                    │
    │  Shows role dropdown:                   │
    │    - user                               │
    │    - company_admin                      │
    │    - super_admin (only for super_admin) │
    └─────────────────────────────────────────┘
                        ↓
    ┌─────────────────────────────────────────┐
    │  Admin Selects New Role & Clicks Save   │
    │    ↓                                    │
    │  updateDoc(db, doc, {role: newRole})   │
    │    ↓                                    │
    │  Firestore Updated!                     │
    └─────────────────────────────────────────┘
                        ↓
    ┌─────────────────────────────────────────┐
    │  Next Time User Logs In:                │
    │    ↓                                    │
    │  getUserData() fetches NEW role         │
    │    ↓                                    │
    │  Sidebar automatically updates          │
    │  New menu items appear                  │
    └─────────────────────────────────────────┘
```

---

## 🔐 Key Security Checkpoints

```
┌─────────────────────────────────────────────────┐
│ 1. LOGIN CHECKPOINT                             │
│    - Firebase Auth validates credentials        │
│    - User document created in Firestore         │
│    - Role initialized to "user"                 │
└─────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────┐
│ 2. AUTH STATE CHECKPOINT                        │
│    - listenAuth verifies user is authenticated  │
│    - getUserData checks Firestore for role      │
│    - Loading state prevents rendering until OK  │
└─────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────┐
│ 3. NAVIGATION CHECKPOINT                        │
│    - Sidebar filters items by role              │
│    - Navbar shows role in user info             │
│    - Invalid routes redirected (see pages)      │
└─────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────┐
│ 4. ADMIN CHECKPOINT                             │
│    - Only company_admin/super_admin see users   │
│    - Firestore updated with new role            │
│    - Changes take effect on next login          │
└─────────────────────────────────────────────────┘
```

---

## 🌳 Component Hierarchy

```
RootLayout (Server)
├─ body
│  └─ AuthProvider (Context)
│     └─ LayoutContent (Client)
│        ├─ Loading State (if auth checking)
│        ├─ Login Page (if not authenticated)
│        └─ Main Layout (if authenticated)
│           ├─ AppSidebar
│           │  └─ Nav Items (filtered by role)
│           ├─ Navbar
│           │  ├─ Logo
│           │  └─ User Info + Logout
│           └─ Main Content
│              ├─ Dashboard Page
│              ├─ Users Page (admin only)
│              ├─ Companies Page (super_admin only)
│              └─ Other pages...
```

---

## 🔄 State Management

```
AuthContext (Global)
├─ firebaseReady: boolean
├─ loading: boolean (auth checking state)
├─ user: AppUser | null
│  ├─ uid
│  ├─ email
│  ├─ role ← Used for sidebar filtering
│  └─ companyId
├─ login(email, password): Promise
├─ logout(): Promise
└─ refresh(): Promise

Sidebar State
├─ user (from context)
├─ loading (from context)
└─ Shows/hides based on loading & role

Users Page State
├─ users: AppUser[]
├─ loadingUsers: boolean
├─ editingUserId: string | null
├─ editingRole: RoleOption
└─ isSaving: boolean
```

---

## ✨ What Happens on Each User Interaction

| Action | What Happens |
|--------|-------------|
| User logs in | Firebase Auth + Create Firestore doc + Load role + Update context |
| Context updates | LayoutContent shows sidebar + navbar |
| User navigates | Sidebar filters items by role + Page checks auth |
| Admin edits role | Firestore updated → User sees new items on next login |
| User logs out | Context cleared + Redirect to login |
| Page reloads | Auth listener re-runs + Role re-fetched from Firestore |

---

## 📈 Performance Considerations

✅ **Optimized:**
- Firestore queries filtered by companyId (indexed queries)
- Loading state prevents unnecessary renders
- Role data cached in context
- Sidebar conditionally renders (early return if no user)

⚠️ **Could be optimized further:**
- Add pagination to user list (for large teams)
- Cache user list in component state
- Add service worker for offline role checks
- Implement role refreshes on app focus

---

This architecture ensures:
- ✅ Users always have correct roles
- ✅ Admins can manage permissions
- ✅ Navigation matches permissions
- ✅ Clean, maintainable code
- ✅ Follows Firebase & React best practices
