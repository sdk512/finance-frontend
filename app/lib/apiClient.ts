import { auth } from "@/app/lib/firebase";

/**
 * Calls a same-origin API route, attaching the current user's Firebase ID
 * token as a Bearer token so the API route can verify + authorize it.
 */
export async function callAdminApi<TResponse>(
  path: string,
  body: Record<string, unknown>
): Promise<TResponse> {
  const user = auth.currentUser;
  if (!user) throw new Error("Not signed in");

  const token = await user.getIdToken();

  const res = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data as TResponse;
}
