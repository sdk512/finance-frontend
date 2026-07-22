
import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  addDoc,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";


const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export type Role = "super_admin" | "company_admin" | "user";

export interface AppUser {
  uid: string;
  email: string;
  role: Role;
  companyId?: string;
}

export interface Company {
  id: string;
  name: string;
  createdAt?: unknown;
}

// ---------- Auth helpers ----------
export async function loginUser(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const user = cred.user;

  const userDocRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userDocRef);

  if (!userSnap.exists()) {
    console.warn(`User profile missing for ${user.email} (uid: ${user.uid}). Creating a default profile.`);

    await setDoc(userDocRef, {
      uid: user.uid,
      email: user.email ?? "",
      name: user.displayName ?? user.email?.split("@")[0] ?? "User",
      role: "user" as Role,
      companyId: null,
      isActive: true,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
    });
  } else {
    const existingData = userSnap.data() as Partial<AppUser> | undefined;
    if (!existingData?.role) {
      await setDoc(
        userDocRef,
        {
          role: "user" as Role,
          companyId: existingData?.companyId ?? null,
          isActive: true,
        },
        { merge: true }
      );
    }
  }

  return user;
}

export async function logoutUser() {
  await signOut(auth);
}

export function listenAuth(cb: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, cb);
}

// ---------- User data ----------
export async function getUserData(uid: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;

  const data = snap.data() as Partial<AppUser> & { role?: Role };
  return {
    uid,
    email: data.email ?? "",
    role: data.role ?? "user",
    companyId: data.companyId,
  };
}

export async function createUserDoc(user: AppUser) {
  await setDoc(doc(db, "users", user.uid), {
    email: user.email,
    role: user.role ?? "user",
    companyId: user.companyId ?? null,
  });
}

// ---------- Companies ----------
export async function getCompanies(): Promise<Company[]> {
  const snap = await getDocs(collection(db, "companies"));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Company, "id">) }));
}

export async function createCompany(name: string): Promise<Company> {
  const ref = await addDoc(collection(db, "companies"), {
    name,
    createdAt: serverTimestamp(),
  });
  return { id: ref.id, name };
}

export async function getUsersByCompany(companyId: string): Promise<AppUser[]> {
  const q = query(collection(db, "users"), where("companyId", "==", companyId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<AppUser, "uid">) }));
}

// Get all users (super admin only)
export async function getAllUsers(): Promise<AppUser[]> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<AppUser, "uid">) }));
}
