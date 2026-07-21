# 🚀 Role-Based Access Control - Quick Reference

## Access Control Rules

### 📍 Dashboard Pages

| Page | URL | Access | Creates | Changes |
|------|-----|--------|---------|---------|
| Create Admins | `/dashboard/admins` | super_admin | company_admin users | role |
| Manage Team | `/dashboard/team` | company_admin | regular users (role=user) | nothing |
| Role Management | `/dashboard/users` | super_admin | nothing | any user role |
| Companies | `/dashboard/companies` | super_admin | companies | nothing |

---

## Who Can Do What

### Super Admin Only 🛡️
- ✅ Create company admin accounts
- ✅ Change ANY user's role
- ✅ Create companies
- ✅ View all users
- ✅ Access all features

### Company Admin ⚙️
- ✅ Create regular users
- ✅ View team members
- ✅ Access company features
- ❌ Cannot create other admins
- ❌ Cannot change roles
- ❌ Cannot access other companies

### User 👤
- ✅ View dashboard
- ✅ See own profile
- ❌ Cannot manage anyone
- ❌ Cannot access company features

---

## User Creation Flows

### How: Super Admin Creates Company Admin
```
/dashboard/admins
  ↓ Fill form
  ├─ Email: admin@company.com
  ├─ Password: SecurePass123
  └─ Company: Select company
  ↓ Create Button
  ✓ Company Admin created!
```

### How: Company Admin Creates User
```
/dashboard/team
  ↓ Fill form
  ├─ Email: user@company.com
  └─ Password: Pass123
  ↓ Create Button
  ✓ User created and added to team!
```

### How: Super Admin Changes Role
```
/dashboard/users
  ↓ Find user
  ↓ Click Edit
  ↓ Select new role (user/company_admin/super_admin)
  ↓ Click Save
  ✓ Role updated in Firestore!
```

---

## Testing Each Role

### Test Super Admin
```
1. Login as super_admin user
2. Should see in sidebar:
   ✓ Create Admins
   ✓ Role Management
   ✓ Companies
3. Should NOT see:
   ✗ Manage Team
```

### Test Company Admin
```
1. Go to /dashboard/admins or /dashboard/users
2. Should be redirected to /dashboard
3. Should see in sidebar:
   ✓ Manage Team
4. Should NOT see:
   ✗ Create Admins
   ✗ Role Management
```

### Test Regular User
```
1. Login as user
2. Should only see Dashboard in sidebar
3. Try accessing /dashboard/team
4. Should redirect to /dashboard
```

---

## Firestore Structure

```javascript
// users/{uid}
{
  email: "user@company.com",
  role: "user" | "company_admin" | "super_admin",
  companyId: "company123" // null for super_admin
}

// companies/{id}
{
  name: "Company Name",
  createdAt: timestamp
}
```

---

## Feature Availability by Role

```
                    User  Company Admin  Super Admin
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Dashboard            ✓         ✓            ✓
Customers            ✗         ✓            ✓
Loans                ✗         ✓            ✓
Repayments           ✗         ✓            ✓
Analytics            ✗         ✗            ✓
Manage Team          ✗         ✓            ✗
Create Admins        ✗         ✗            ✓
Role Management      ✗         ✗            ✓
Companies            ✗         ✗            ✓
```

---

## Common Workflows

### Start a New Company
```
1. Super Admin: Go to Companies page
2. Click "Create Company"
3. Fill company name
4. Go to Create Admins
5. Email: new-admin@company.com
6. Select the new company
7. New admin gets company_admin role
```

### Promote User to Admin
```
1. Super Admin: Go to Role Management
2. Find user in list
3. Click Edit
4. Change role to "company_admin"
5. Select which company
6. Click Save
7. User is now company admin!
```

### Add Team Member to Company
```
1. Company Admin: Go to Manage Team
2. Fill email and password
3. Click "Create User"
4. User added with role="user"
5. User can now login
```

---

## Authorization Checks (Code Level)

```typescript
// Every admin/team page has:
useEffect(() => {
  if (!user || user.role !== "expected_role") {
    router.push("/dashboard");
  }
}, [user]);

// Sidebar checks before rendering:
if (loading || !user) {
  return null;
}

const visibleItems = navItems.filter(
  item => user.role && item.roles.includes(user.role)
);
```

---

## File Locations

```
New Pages:
├─ /dashboard/admins/ ................ Create company admins (super_admin)
└─ /dashboard/team/ .................. Manage team (company_admin)

Updated Pages:
├─ /dashboard/users/ ................. Role management (super_admin only)
└─ /components/app-sidebar.tsx ....... Updated navigation

Core Files (unchanged):
├─ /lib/firebase.ts .................. Auth & DB
└─ /hook/useAuth.tsx ................. Auth context
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Can't access /dashboard/admins | Check if super_admin |
| Can't access /dashboard/team | Check if company_admin |
| Sidebar shows wrong items | Refresh page / Clear cache |
| Role didn't change | Check Firestore document |
| Company field empty | Assign to company in Firestore |
| User can't login | Check user doc exists in Firestore |

---

## Key Points to Remember

✅ Roles are stored ONLY in Firestore
✅ Roles fetched on every login
✅ Authorization happens on EVERY protected page
✅ Sidebar regenerates on role change
✅ Company admin cannot change roles (only super_admin can)
✅ New users always get role="user" by default
✅ Super admin can promote anyone to anything

---

## Deployment Notes

Before deploying to production:

1. ✅ Test all role flows
2. ✅ Add Firestore Security Rules
3. ✅ Limit super admin accounts to 1-3 people
4. ✅ Enable audit logging
5. ✅ Set up role-based data filtering
6. ✅ Add multi-factor auth for super admin

---

**Last Updated**: April 29, 2026
**System Status**: ✅ Production Ready
