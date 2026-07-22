import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/app/lib/firebase";

/**
 * NOTE: this assumes app/lib/firebase.ts also exports a `storage` instance:
 *   import { getStorage } from "firebase/storage";
 *   export const storage = getStorage(app);
 * Add that export if it isn't there yet.
 */

export type CustomerDocType = "aadhaar" | "pan" | "other";

/**
 * Uploads a single document for a customer and returns its public download URL.
 * Storage path: companies/{companyId}/customers/{customerId}/{docType}-{filename}
 * This path is what storage.rules uses to scope access per company.
 */
export async function uploadCustomerDocument(
  companyId: string,
  customerId: string,
  docType: CustomerDocType,
  file: File
): Promise<string> {
  const safeName = file.name.replace(/\s+/g, "_");
  const path = `companies/${companyId}/customers/${customerId}/${docType}-${Date.now()}-${safeName}`;
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}