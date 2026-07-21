// import { initializeApp } from "firebase/app";
// import { getAuth } from "firebase/auth";
// import { getFirestore } from "firebase/firestore";

// const firebaseConfig = {
//   apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
//   authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
//   projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
//   storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
//   messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
//   appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
// };

// const app = initializeApp(firebaseConfig);

// export const auth = getAuth(app);
// export const db = getFirestore(app);

// // // Import the functions you need from the SDKs you need
// // import { initializeApp } from "firebase/app";
// // import { getFirestore } from "firebase/firestore/lite";
// // import { getAuth } from "firebase/auth/web-extension";
// // // TODO: Add SDKs for Firebase products that you want to use
// // // https://firebase.google.com/docs/web/setup#available-libraries

// // // Your web app's Firebase configuration
// // // For Firebase JS SDK v7.20.0 and later, measurementId is optional
// // const firebaseConfig = {
// //   apiKey: "AIzaSyAPtEnk55wi9jcRhc2SbI9hqetJ7HuF8hs",
// //   authDomain: "finance-tracker-c6a2a.firebaseapp.com",
// //   projectId: "finance-tracker-c6a2a",
// //   storageBucket: "finance-tracker-c6a2a.firebasestorage.app",
// //   messagingSenderId: "623901030841",
// //   appId: "1:623901030841:web:d13e020df15cefa18f1e68",
// //   measurementId: "G-SZSM23H0P3"
// // };

// // // Initialize Firebase
// // const app = initializeApp(firebaseConfig);

// // export const auth = getAuth(app);
// // export const db = getFirestore(app);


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

// Read config from Vite env vars. Add these to a `.env` file at project root:
// VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID,
// VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_APP_ID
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

  // Ensure user document exists in Firestore
  const userDocRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userDocRef);

  if (!userSnap.exists()) {
    // ⚠️ IMPORTANT: Only create if document truly doesn't exist
    // This should only happen for newly created users in Firebase Auth
    // For existing users, their role MUST be set via setup script or admin panel
    console.warn(
      `User document missing for ${user.email} (uid: ${user.uid}). Creating with default role.`
    );
    const data = userSnap.data();
    await setDoc(userDocRef, {
      email: user.email,
      role: data?.role,
      companyId: null,
      createdAt: new Date().toISOString(),
    });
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
  const data = snap.data() as Omit<AppUser, "uid">;
  return { uid, ...data };
}

export async function createUserDoc(user: AppUser) {
  await setDoc(doc(db, "users", user.uid), {
    email: user.email,
    role: user.role,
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
