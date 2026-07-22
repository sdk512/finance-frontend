import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/app/lib/firebaseAdmin";

function generateTempPassword(): string {
  // Simple, readable temp password. Company admin should change it on first login.
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 12; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export async function POST(req: NextRequest) {
  try {
    if (!adminAuth || !adminDb) {
      return NextResponse.json(
        { error: "Firebase Admin is not configured on this server." },
        { status: 503 }
      );
    }

    // 1. Authenticate the caller
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) {
      return NextResponse.json({ error: "Missing auth token" }, { status: 401 });
    }

    const decoded = await adminAuth.verifyIdToken(token);
    const callerProfileSnap = await adminDb.collection("users").doc(decoded.uid).get();
    const callerProfile = callerProfileSnap.data();

    // 2. Authorize: only super_admin may create a company admin
    if (!callerProfile || callerProfile.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden: super_admin role required" }, { status: 403 });
    }

    // 3. Validate input
    const body = await req.json();
    const { companyId, name, email } = body as {
      companyId?: string;
      name?: string;
      email?: string;
    };

    if (!companyId || !name || !email) {
      return NextResponse.json(
        { error: "companyId, name, and email are required" },
        { status: 400 }
      );
    }

    const companySnap = await adminDb.collection("companies").doc(companyId).get();
    if (!companySnap.exists) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    // 4. Create the Firebase Auth user
    const tempPassword = generateTempPassword();
    const newUser = await adminAuth.createUser({
      email,
      password: tempPassword,
      displayName: name,
    });

    // 5. Create the Firestore profile doc
    await adminDb.collection("users").doc(newUser.uid).set({
      uid: newUser.uid,
      email,
      name,
      role: "company_admin",
      companyId,
      isActive: true,
      createdBy: decoded.uid,
      createdAt: new Date(),
    });

    // 6. Link the company to its new admin
    await adminDb.collection("companies").doc(companyId).update({
      companyAdminId: newUser.uid,
    });

    return NextResponse.json({
      uid: newUser.uid,
      email,
      tempPassword, // shown once to the super_admin to share with the company admin
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
