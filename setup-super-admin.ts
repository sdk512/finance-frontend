/**
 * SETUP SUPER ADMIN - Run this ONCE before testing
 * 
 * Instructions:
 * 1. First create a user in Firebase Auth manually (go to Firebase Console > Authentication)
 *    Email: superadmin@test.com
 *    Password: SuperAdmin123
 * 
 * 2. Copy the UID from Firebase Console
 * 
 * 3. Update the UID below
 * 
 * 4. Run this script: npx ts-node setup-super-admin.ts
 * 
 * This creates the Firestore document with correct role so login works properly.
 */

import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// TODO: Replace with actual UID from Firebase Console
const SUPER_ADMIN_UID = "jMQq1tToOaX29lUt7vLUH1XgPnA2";
const SUPER_ADMIN_EMAIL = "shubhamkalaskar22@gmail.com";

async function setupSuperAdmin() {
  try {
    console.log("Setting up Super Admin...");

    if (SUPER_ADMIN_UID === "jMQq1tToOaX29lUt7vLUH1XgPnA2") {
      console.error("❌ ERROR: Replace SUPER_ADMIN_UID with actual UID from Firebase Console");
      console.error("Steps:");
      console.error("1. Go to Firebase Console > Authentication");
      console.error("2. Create user: superadmin@test.com / SuperAdmin123");
      console.error("3. Copy the UID");
      console.error("4. Replace SUPER_ADMIN_UID in this file");
      process.exit(1);
    }

    // Create super_admin user document in Firestore
    await setDoc(doc(db, "users", SUPER_ADMIN_UID), {
      email: SUPER_ADMIN_EMAIL,
      role: "super_admin",
      companyId: null,
    });

    console.log("✅ Super Admin setup complete!");
    console.log(`Email: ${SUPER_ADMIN_EMAIL}`);
    console.log("Password: SuperAdmin123");
    console.log("\nYou can now login with these credentials!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

setupSuperAdmin();
