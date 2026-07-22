import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  serverTimestamp,
  addDoc,
} from "firebase/firestore";
import { db } from "@/app/lib/firebase";
import type { Company } from "@/app/types";

const COMPANIES_COLLECTION = "companies";

/**
 * super_admin only: create a new finance company.
 * companyAdminId can be attached later via assignCompanyAdmin once that
 * admin's user profile has been created.
 */
export async function createCompany(params: {
  name: string;
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  createdBy: string;
}): Promise<string> {
  const ref = await addDoc(collection(db, COMPANIES_COLLECTION), {
    name: params.name,
    address: params.address ?? "",
    contactEmail: params.contactEmail ?? "",
    contactPhone: params.contactPhone ?? "",
    companyAdminId: null,
    isActive: true,
    createdBy: params.createdBy,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getCompany(companyId: string): Promise<Company | null> {
  const snap = await getDoc(doc(db, COMPANIES_COLLECTION, companyId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Company;
}

/**
 * super_admin only: list every company on the platform.
 */
export async function listCompanies(): Promise<Company[]> {
  const snap = await getDocs(collection(db, COMPANIES_COLLECTION));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Company));
}

export async function assignCompanyAdmin(companyId: string, adminUid: string): Promise<void> {
  await updateDoc(doc(db, COMPANIES_COLLECTION, companyId), {
    companyAdminId: adminUid,
  });
}

export async function updateCompany(
  companyId: string,
  updates: Partial<Pick<Company, "name" | "address" | "contactEmail" | "contactPhone" | "isActive">>
): Promise<void> {
  await updateDoc(doc(db, COMPANIES_COLLECTION, companyId), updates);
}
