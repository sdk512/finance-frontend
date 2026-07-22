import {
  doc,
  setDoc,
  updateDoc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/app/lib/firebase";
import type { Customer, CustomerDocuments } from "@/app/types";

const CUSTOMERS_COLLECTION = "customers";

/**
 * Generates a Firestore document id WITHOUT writing anything yet. Used so
 * document uploads (which need a stable customerId for the storage path)
 * can happen before the Firestore record is actually created.
 */
export function newCustomerId(): string {
  return doc(collection(db, CUSTOMERS_COLLECTION)).id;
}

export async function createCustomer(
  id: string,
  data: {
    companyId: string;
    name: string;
    address: string;
    mobile: string;
    guarantorName: string;
    guarantorAddress: string;
    guarantorMobile: string;
    documents: CustomerDocuments;
    createdBy: string;
  }
): Promise<void> {
  await setDoc(doc(db, CUSTOMERS_COLLECTION, id), {
    id,
    ...data,
    isActive: true,
    createdAt: serverTimestamp(),
  });
}

export async function getCustomer(id: string): Promise<Customer | null> {
  const snap = await getDoc(doc(db, CUSTOMERS_COLLECTION, id));
  if (!snap.exists()) return null;
  return snap.data() as Customer;
}

/**
 * List every customer belonging to a company (scoped for the 'user' role
 * within that company).
 */
export async function listCustomers(companyId: string): Promise<Customer[]> {
  const q = query(collection(db, CUSTOMERS_COLLECTION), where("companyId", "==", companyId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Customer);
}

export async function updateCustomer(
  id: string,
  updates: Partial<
    Pick<
      Customer,
      | "name"
      | "address"
      | "mobile"
      | "guarantorName"
      | "guarantorAddress"
      | "guarantorMobile"
      | "documents"
      | "isActive"
    >
  >
): Promise<void> {
  await updateDoc(doc(db, CUSTOMERS_COLLECTION, id), updates);
}