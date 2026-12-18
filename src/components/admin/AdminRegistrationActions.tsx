"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

interface AdminRegistrationActionsProps {
  registrationId: string;
  name: string;
}

export function AdminRegistrationActions({
  registrationId,
  name,
}: AdminRegistrationActionsProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/registrations/${encodeURIComponent(registrationId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const json = (await res.json()) as { message?: string };
        setError(json.message || "Failed to delete registration.");
        return;
      }
      router.push("/admin/registrations");
      router.refresh();
    } catch {
      setError("Network error while deleting registration.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="inline-flex items-center gap-2 rounded-sm border border-red-500/40 bg-red-950/25 px-4 py-2 font-mono text-xs text-red-300 uppercase hover:bg-red-950/50"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Delete Registration
      </button>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080D1B]/85 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-sm border border-red-500/40 bg-[#10182B] p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#F5F3ED]">
              Confirm Deletion
            </h2>
            <p className="text-sm text-[#A6ADC0]">
              Permanently remove registration{" "}
              <span className="font-mono text-[#D6AE55]">{registrationId}</span>{" "}
              for <span className="text-[#F5F3ED] font-medium">{name}</span>?
              Team counts and status will update automatically.
            </p>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-sm border border-[#D6AE55]/30 px-4 py-2 text-xs text-[#A6ADC0]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-sm bg-red-600 px-4 py-2 text-xs font-semibold text-white uppercase hover:bg-red-500 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
