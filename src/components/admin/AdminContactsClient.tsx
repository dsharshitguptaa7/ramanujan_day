"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  MessageCircle,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  buildWhatsAppUrl,
  WHATSAPP_CATEGORIES,
} from "@/lib/team-validation";

interface ContactItem {
  id: string;
  name: string;
  role: string | null;
  phoneNumber: string;
  category: string;
  description: string | null;
  displayOrder: number;
  isActive: boolean;
}

export function AdminContactsClient() {
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ContactItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [category, setCategory] = useState<string>(WHATSAPP_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const loadContacts = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/contacts", { cache: "no-store" });
      const json = (await res.json()) as {
        success: boolean;
        data?: ContactItem[];
      };
      if (json.success && json.data) {
        setContacts(json.data);
      }
    } catch {
      setBanner({ type: "error", text: "Failed to load WhatsApp contacts." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/contacts", { cache: "no-store" })
      .then((res) => res.json())
      .then((json: { success: boolean; data?: ContactItem[] }) => {
        if (active && json.success && json.data) setContacts(json.data);
      })
      .catch(() => {
        if (active)
          setBanner({
            type: "error",
            text: "Failed to load WhatsApp contacts.",
          });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setName("");
    setRole("");
    setPhoneNumber("");
    setCategory(WHATSAPP_CATEGORIES[0]);
    setDescription("");
    setDisplayOrder(String(contacts.length + 1));
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (c: ContactItem) => {
    setEditingId(c.id);
    setName(c.name);
    setRole(c.role ?? "");
    setPhoneNumber(c.phoneNumber);
    setCategory(c.category);
    setDescription(c.description ?? "");
    setDisplayOrder(String(c.displayOrder));
    setIsActive(c.isActive);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);

    const url = editingId
      ? `/api/admin/contacts/${editingId}`
      : "/api/admin/contacts";
    const method = editingId ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          role,
          phoneNumber,
          category,
          description,
          displayOrder: Number(displayOrder) || 0,
          isActive,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        message?: string;
        fieldErrors?: Record<string, string[]>;
      };
      if (!res.ok || !json.success) {
        const firstFieldErr = json.fieldErrors
          ? Object.values(json.fieldErrors).flat()[0]
          : null;
        setBanner({
          type: "error",
          text: firstFieldErr || json.message || "Unable to save contact.",
        });
        return;
      }
      setModalOpen(false);
      setBanner({
        type: "success",
        text: editingId
          ? "WhatsApp contact updated."
          : "WhatsApp contact added.",
      });
      await loadContacts();
    } catch {
      setBanner({ type: "error", text: "Network error while saving contact." });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (c: ContactItem) => {
    try {
      const res = await fetch(`/api/admin/contacts/${c.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !c.isActive }),
      });
      if (res.ok) await loadContacts();
    } catch {
      setBanner({ type: "error", text: "Failed to toggle contact status." });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/contacts/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setBanner({ type: "error", text: "Failed to delete contact." });
        return;
      }
      setDeleteTarget(null);
      setBanner({ type: "success", text: "WhatsApp contact deleted." });
      await loadContacts();
    } catch {
      setBanner({ type: "error", text: "Network error while deleting." });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.22em] text-[#D6AE55] uppercase">
            Query Support
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F3ED]">
            WhatsApp Contact Management
          </h1>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-sm bg-[#D6AE55] px-4 py-2.5 font-mono text-xs font-semibold text-[#080D1B] uppercase hover:bg-[#e2be6c]"
        >
          <Plus className="h-4 w-4" />
          Add WhatsApp Contact
        </button>
      </div>

      {banner && (
        <div
          role="alert"
          className={`flex items-center gap-2.5 rounded-sm border px-4 py-3 text-sm ${
            banner.type === "success"
              ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-200"
              : "border-red-500/40 bg-red-950/30 text-red-200"
          }`}
        >
          {banner.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <p>{banner.text}</p>
        </div>
      )}

      {loading ? (
        <div className="p-12 flex items-center justify-center gap-3 text-sm text-[#A6ADC0]">
          <Loader2 className="h-5 w-5 animate-spin text-[#D6AE55]" />
          Loading WhatsApp contacts...
        </div>
      ) : contacts.length === 0 ? (
        <div className="rounded-sm border border-[#D6AE55]/20 bg-[#10182B] p-12 text-center space-y-3">
          <p className="font-serif text-xl text-[#F5F3ED]">
            No WhatsApp contacts configured yet.
          </p>
          <p className="text-sm text-[#A6ADC0]">
            Add a contact person to enable WhatsApp query buttons on the public
            website.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {contacts.map((c) => (
            <div
              key={c.id}
              className={`rounded-sm border p-5 bg-[#10182B] flex flex-col justify-between space-y-4 ${
                c.isActive ? "border-[#D6AE55]/30" : "border-white/10 opacity-65"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#65B8FF] uppercase">
                    {c.category}
                  </span>
                  <span
                    className={`font-mono text-[10px] uppercase ${
                      c.isActive ? "text-emerald-400" : "text-[#A6ADC0]"
                    }`}
                  >
                    #{c.displayOrder} · {c.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <h3 className="font-serif text-2xl font-semibold text-[#F5F3ED]">
                  {c.name}
                </h3>
                {c.role && <p className="text-xs text-[#D6AE55]">{c.role}</p>}

                <p className="font-mono text-xs text-[#F5F3ED] flex items-center gap-1.5">
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                  +{c.phoneNumber}
                </p>

                {c.description && (
                  <p className="text-xs text-[#A6ADC0] leading-relaxed">
                    {c.description}
                  </p>
                )}
              </div>

              <div className="space-y-3 pt-3 border-t border-[#D6AE55]/15">
                <a
                  href={buildWhatsAppUrl(c.phoneNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#65B8FF] hover:underline"
                >
                  Test wa.me/{c.phoneNumber}
                  <ExternalLink className="h-3 w-3" />
                </a>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggle(c)}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A6ADC0] hover:text-[#F5F3ED]"
                  >
                    {c.isActive ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    {c.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="inline-flex items-center gap-1 rounded-sm border border-[#D6AE55]/30 px-2.5 py-1 font-mono text-[11px] text-[#D6AE55] hover:bg-[#D6AE55]/10"
                    >
                      <Edit3 className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      className="inline-flex items-center gap-1 rounded-sm border border-red-500/35 px-2.5 py-1 font-mono text-[11px] text-red-300 hover:bg-red-950/40"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080D1B]/85 backdrop-blur-sm p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-sm border border-[#D6AE55]/45 bg-[#10182B] p-6 sm:p-7 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-[#D6AE55]/15 pb-3">
              <h2 className="font-serif text-2xl font-semibold text-[#F5F3ED]">
                {editingId ? "Edit" : "Add"} WhatsApp Contact
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="text-[#A6ADC0] hover:text-[#F5F3ED]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                  Contact Person Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                    Designation / Role
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g., Student Coordinator"
                    className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                    Query Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                  >
                    {WHATSAPP_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                  WhatsApp Number with Country Code *
                </label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g., +91 9876543210"
                  className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 font-mono text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#A6ADC0]">
                  Automatically normalized to digits-only format for wa.me links.
                </p>
              </div>

              <div>
                <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Contact for quiz rules and team eligibility."
                  className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(e.target.value)}
                    className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                  />
                </div>
                <label className="flex items-center gap-2.5 pt-5 cursor-pointer text-sm text-[#F5F3ED]">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-[#D6AE55]"
                  />
                  Active on Public Site
                </label>
              </div>

              <div className="pt-3 border-t border-[#D6AE55]/15 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-sm border border-[#D6AE55]/30 px-4 py-2 text-xs text-[#A6ADC0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-sm bg-[#D6AE55] px-5 py-2 text-xs font-semibold text-[#080D1B] uppercase hover:bg-[#e2be6c] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Contact"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080D1B]/85 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-sm border border-red-500/40 bg-[#10182B] p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#F5F3ED]">
              Confirm Deletion
            </h2>
            <p className="text-sm text-[#A6ADC0]">
              Remove{" "}
              <span className="text-[#F5F3ED] font-medium">
                {deleteTarget.name}
              </span>{" "}
              from WhatsApp contacts?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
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
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
