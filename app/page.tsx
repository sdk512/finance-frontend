"use client";
import { useAuth } from "./hook/useAuth";


export default function Home() {
  const { user, } = useAuth();

  console.log("user data", user)

  return (
    <div>
      <h2>Home</h2>

      {user && (
        <>
          <p>Email: {user.email}</p>
          <p>Role: {user.role}</p>
        </>
      )}

      {/* Super Admin View
      {user?.role === "super_admin" && (
        <div>
          <h3>Companies</h3>
          {getCompanies.map(c => (
            <div key={c.id}>{c.name}</div>
          ))}
        </div>
      )} */}
    </div>
  );
}