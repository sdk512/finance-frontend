import { FiAlertTriangle } from "react-icons/fi";

export function FirebaseConfigNotice() {
  return (
    <div className="mx-auto mt-10 max-w-2xl rounded-xl border border-amber-300 bg-amber-50 p-6 text-amber-900 shadow-sm">
      <div className="flex items-start gap-3">
        <FiAlertTriangle className="mt-1 h-5 w-5 flex-shrink-0" />
        <div className="space-y-2 text-sm leading-relaxed">
          <p className="font-semibold">Firebase is not configured yet.</p>
          <p>
            Create a <code className="rounded bg-amber-100 px-1">.env</code> file at the project
            root with these keys from your Firebase Console (Project Settings → SDK config):
          </p>
          <pre className="overflow-auto rounded-md bg-amber-100 p-3 text-xs">
            {`VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...`}
          </pre>
          <p>Then restart the dev server.</p>
        </div>
      </div>
    </div>
  );
}
