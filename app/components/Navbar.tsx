"use client";
import { FiLogOut, FiTrendingUp } from "react-icons/fi";
import { useAuth } from "@/app/hook/useAuth";
import { useRouter } from "next/navigation";
import Link from "next/link";

const roleLabel: Record<string, string> = {
  super_admin: "Super Admin",
  company_admin: "Company Admin",
  user: "User",
};

// export function Navbar() {
//   const { user, logout } = useAuth();
//   const navigate = useRouter();

//   const handleLogout = async () => {
//     await logout();
//     navigate.push("/login");
//   };

//   return (
//     <header className="border-b border-border bg-card/60 backdrop-blur supports-[backdrop-filter]:bg-card/40">
//       <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
//         <Link href="/dashboard" className="flex items-center gap-2 font-semibold tracking-tight">
//           <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
//             <FiTrendingUp />
//           </span>
//           <span>Finance Tracker</span>
//         </Link>
//         {user && (
//           <div className="flex items-center gap-4">
//             <div className="hidden text-right sm:block">
//               <div className="text-sm font-medium leading-tight text-foreground">{user.email}</div>
//               <div className="text-xs text-muted-foreground">
//                 {roleLabel[user.role] ?? user.role}
//               </div>
//             </div>
//             <button
//               onClick={handleLogout}
//               className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
//             >
//               <FiLogOut /> Logout
//             </button>
//           </div>
//         )}
//       </div>
//     </header>
//   );
// }
export function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <header className="border-b bg-card/60 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">

        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <FiTrendingUp />
          <span>Finance Tracker</span>
        </Link>

        {/* User Section */}
        {user && (
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-medium">{user.email}</div>
              <div className="text-xs text-muted-foreground">
                {roleLabel[user.role]}
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 border rounded"
            >
              <FiLogOut /> Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}