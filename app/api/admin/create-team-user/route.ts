import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/app/lib/firebaseAdmin";

function generateTempPassword(): string {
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
    const callerSnap = await adminDb.collection("users").doc(decoded.uid).get();
    const caller = callerSnap.data();

    // 2. Authorize: only an active company_admin may create team users,
    // and ONLY within their own company. companyId is taken from the
    // caller's own profile, never from the request body, so it can't be spoofed.
    if (!caller || caller.role !== "company_admin" || !caller.isActive) {
      return NextResponse.json(
        { error: "Forbidden: active company_admin role required" },
        { status: 403 }
      );
    }
    const companyId = caller.companyId as string;
    if (!companyId) {
      return NextResponse.json({ error: "Caller has no companyId set" }, { status: 400 });
    }

    // 3. Validate input
    const body = await req.json();
    const { name, email } = body as { name?: string; email?: string };
    if (!name || !email) {
      return NextResponse.json({ error: "name and email are required" }, { status: 400 });
    }

    // 4. Create the Firebase Auth user
    const tempPassword = generateTempPassword();
    const newUser = await adminAuth.createUser({
      email,
      password: tempPassword,
      displayName: name,
    });

    // 5. Create the Firestore profile doc, locked to the caller's company
    await adminDb.collection("users").doc(newUser.uid).set({
      uid: newUser.uid,
      email,
      name,
      role: "user",
      companyId,
      isActive: true,
      createdBy: decoded.uid,
      createdAt: new Date(),
    });

    return NextResponse.json({
      uid: newUser.uid,
      email,
      tempPassword,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}