import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/app/lib/firebase";
import type { UserProfile, UserRole } from "@/app/types";

const USERS_COLLECTION = "users";

/**
 * Fetch a single user's profile (role + company binding) by uid.
 * Returns null if no profile document exists yet.
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, USERS_COLLECTION, uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

/**
 * Create a user profile document. Called by an admin flow (super_admin creates
 * company_admin, company_admin creates user) — NOT by the signup form itself,
 * since regular users don't self-register in this system.
 */
export async function createUserProfile(params: {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  companyId: string | null;
  createdBy: string;
}): Promise<void> {
  const ref = doc(db, USERS_COLLECTION, params.uid);
  const profile: Omit<UserProfile, "createdAt"> & { createdAt: unknown } = {
    uid: params.uid,
    email: params.email,
    name: params.name,
    role: params.role,
    companyId: params.companyId,
    isActive: true,
    createdBy: params.createdBy,
    createdAt: serverTimestamp(),
  };
  await setDoc(ref, profile);
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<Pick<UserProfile, "name" | "isActive" | "role">>
): Promise<void> {
  const ref = doc(db, USERS_COLLECTION, uid);
  await updateDoc(ref, updates);
}

/**
 * List every user belonging to a single company (used by company_admin to
 * manage their team).
 */
export async function listCompanyUsers(companyId: string): Promise<UserProfile[]> {
  const q = query(collection(db, USERS_COLLECTION), where("companyId", "==", companyId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as UserProfile);
}
