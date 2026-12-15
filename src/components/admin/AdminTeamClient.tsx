"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from "lucide-react";

interface FacultyMember {
  id: string;
  name: string;
  designation: string | null;
  department: string | null;
  role: string | null;
  photoUrl: string | null;
  bio: string | null;
  displayOrder: number;
  isActive: boolean;
}

interface StudentMember {
  id: string;
  name: string;
  course: string | null;
  year: string | null;
  role: string | null;
  photoUrl: string | null;
  bio: string | null;
  displayOrder: number;
  isActive: boolean;
}

type TeamTab = "faculty" | "students";

export function AdminTeamClient() {
  const [tab, setTab] = useState<TeamTab>("faculty");
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [students, setStudents] = useState<StudentMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
    kind: TeamTab;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Form fields
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("");
  const [course, setCourse] = useState("");
  const [year, setYear] = useState("");
  const [role, setRole] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [bio, setBio] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      const [facRes, stuRes] = await Promise.all([
        fetch("/api/admin/team/faculty", { cache: "no-store" }),
        fetch("/api/admin/team/students", { cache: "no-store" }),
      ]);
      const facJson = (await facRes.json()) as {
        success: boolean;
        data?: FacultyMember[];
      };
      const stuJson = (await stuRes.json()) as {
        success: boolean;
        data?: StudentMember[];
      };
      if (facJson.success && facJson.data) setFaculty(facJson.data);
      if (stuJson.success && stuJson.data) setStudents(stuJson.data);
    } catch {
      setBanner({ type: "error", text: "Failed to load organizing team." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/team/faculty", { cache: "no-store" }).then((r) =>
        r.json()
      ),
      fetch("/api/admin/team/students", { cache: "no-store" }).then((r) =>
        r.json()
      ),
    ])
      .then(
        ([facJson, stuJson]: [
          { success: boolean; data?: FacultyMember[] },
          { success: boolean; data?: StudentMember[] },
        ]) => {
          if (!active) return;
          if (facJson.success && facJson.data) setFaculty(facJson.data);
          if (stuJson.success && stuJson.data) setStudents(stuJson.data);
        }
      )
      .catch(() => {
        if (active)
          setBanner({ type: "error", text: "Failed to load organizing team." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setName("");
    setDesignation("");
    setDepartment("Department of Mathematics");
    setCourse("");
    setYear("");
    setRole("");
    setPhotoUrl("");
    setBio("");
    setDisplayOrder(
      String(tab === "faculty" ? faculty.length + 1 : students.length + 1)
    );
    setIsActive(true);
    setModalOpen(true);
  };

  const openEditFaculty = (m: FacultyMember) => {
    setTab("faculty");
    setEditingId(m.id);
    setName(m.name);
    setDesignation(m.designation ?? "");
    setDepartment(m.department ?? "");
    setRole(m.role ?? "");
    setPhotoUrl(m.photoUrl ?? "");
    setBio(m.bio ?? "");
    setDisplayOrder(String(m.displayOrder));
    setIsActive(m.isActive);
    setModalOpen(true);
  };

  const openEditStudent = (m: StudentMember) => {
    setTab("students");
    setEditingId(m.id);
    setName(m.name);
    setCourse(m.course ?? "");
    setYear(m.year ?? "");
    setRole(m.role ?? "");
    setPhotoUrl(m.photoUrl ?? "");
    setBio(m.bio ?? "");
    setDisplayOrder(String(m.displayOrder));
    setIsActive(m.isActive);
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setBanner(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        success: boolean;
        url?: string;
        message?: string;
      };
      if (!res.ok || !json.success || !json.url) {
        setBanner({
          type: "error",
          text: json.message || "Failed to upload image.",
        });
        return;
      }
      setPhotoUrl(json.url);
    } catch {
      setBanner({ type: "error", text: "Network error during image upload." });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);

    const endpointBase =
      tab === "faculty" ? "/api/admin/team/faculty" : "/api/admin/team/students";
    const url = editingId ? `${endpointBase}/${editingId}` : endpointBase;
    const method = editingId ? "PATCH" : "POST";

    const payload =
      tab === "faculty"
        ? {
            name,
            designation,
            department,
            role,
            photoUrl,
            bio,
            displayOrder: Number(displayOrder) || 0,
            isActive,
          }
        : {
            name,
            course,
            year,
            role,
            photoUrl,
            bio,
            displayOrder: Number(displayOrder) || 0,
            isActive,
          };

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { success: boolean; message?: string };
      if (!res.ok || !json.success) {
        setBanner({
          type: "error",
          text: json.message || "Unable to save team member.",
        });
        return;
      }
      setModalOpen(false);
      setBanner({
        type: "success",
        text: editingId
          ? "Team member updated successfully."
          : "Team member added successfully.",
      });
      await loadAll();
    } catch {
      setBanner({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (
    kind: TeamTab,
    id: string,
    current: boolean
  ) => {
    const endpoint =
      kind === "faculty"
        ? `/api/admin/team/faculty/${id}`
        : `/api/admin/team/students/${id}`;
    try {
      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !current }),
      });
      if (res.ok) {
        await loadAll();
      }
    } catch {
      setBanner({ type: "error", text: "Failed to update visibility status." });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const endpoint =
      deleteTarget.kind === "faculty"
        ? `/api/admin/team/faculty/${deleteTarget.id}`
        : `/api/admin/team/students/${deleteTarget.id}`;

    try {
      const res = await fetch(endpoint, { method: "DELETE" });
      if (!res.ok) {
        setBanner({ type: "error", text: "Failed to delete member." });
        return;
      }
      setDeleteTarget(null);
      setBanner({ type: "success", text: "Team member deleted." });
      await loadAll();
    } catch {
      setBanner({ type: "error", text: "Network error while deleting." });
    } finally {
      setDeleting(false);
    }
  };

  const activeList = tab === "faculty" ? faculty : students;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.22em] text-[#D6AE55] uppercase">
            Organizing Team
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F3ED]">
            Faculty &amp; Student Organizers
          </h1>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-sm bg-[#D6AE55] px-4 py-2.5 font-mono text-xs font-semibold text-[#080D1B] uppercase hover:bg-[#e2be6c]"
        >
          <Plus className="h-4 w-4" />
          Add {tab === "faculty" ? "Faculty Member" : "Student Organizer"}
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 border-b border-[#D6AE55]/20 pb-3">
        <button
          type="button"
          onClick={() => setTab("faculty")}
          className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 font-mono text-xs uppercase transition-colors ${
            tab === "faculty"
              ? "bg-[#D6AE55]/15 text-[#D6AE55] border border-[#D6AE55]/50"
              : "text-[#A6ADC0] hover:text-[#F5F3ED] border border-transparent"
          }`}
        >
          <UserCheck className="h-4 w-4" />
          Faculty Team ({faculty.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("students")}
          className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 font-mono text-xs uppercase transition-colors ${
            tab === "students"
              ? "bg-[#D6AE55]/15 text-[#D6AE55] border border-[#D6AE55]/50"
              : "text-[#A6ADC0] hover:text-[#F5F3ED] border border-transparent"
          }`}
        >
          <Users className="h-4 w-4" />
          Student Team ({students.length})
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

      {/* List */}
      {loading ? (
        <div className="p-12 flex items-center justify-center gap-3 text-sm text-[#A6ADC0]">
          <Loader2 className="h-5 w-5 animate-spin text-[#D6AE55]" />
          Loading team members...
        </div>
      ) : activeList.length === 0 ? (
        <div className="rounded-sm border border-[#D6AE55]/20 bg-[#10182B] p-12 text-center space-y-3">
          <p className="font-serif text-xl text-[#F5F3ED]">
            No {tab === "faculty" ? "faculty members" : "student organizers"}{" "}
            added yet.
          </p>
          <p className="text-sm text-[#A6ADC0]">
            Use the button above to add organizing team members.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tab === "faculty"
            ? faculty.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-sm border p-5 bg-[#10182B] flex flex-col justify-between space-y-4 ${
                    m.isActive ? "border-[#D6AE55]/30" : "border-white/10 opacity-65"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {m.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.photoUrl}
                        alt={m.name}
                        className="h-14 w-14 rounded-sm object-cover border border-[#D6AE55]/35 shrink-0"
                      />
                    ) : (
                      <div className="h-14 w-14 rounded-sm border border-[#D6AE55]/35 bg-[#080D1B] flex items-center justify-center font-serif text-lg text-[#D6AE55] shrink-0">
                        {m.name
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((p) => p[0]?.toUpperCase())
                          .join("")}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-[#D6AE55]">
                          #{m.displayOrder}
                        </span>
                        <span
                          className={`font-mono text-[10px] uppercase ${
                            m.isActive ? "text-emerald-400" : "text-[#A6ADC0]"
                          }`}
                        >
                          {m.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-[#F5F3ED] truncate">
                        {m.name}
                      </h3>
                      {m.designation && (
                        <p className="text-xs text-[#65B8FF]">{m.designation}</p>
                      )}
                      {m.department && (
                        <p className="text-xs text-[#A6ADC0]">{m.department}</p>
                      )}
                    </div>
                  </div>

                  {m.role && (
                    <p className="text-xs text-[#F5F3ED] border-t border-[#D6AE55]/15 pt-3">
                      <span className="font-mono text-[10px] text-[#D6AE55] uppercase block">
                        Responsibility
                      </span>
                      {m.role}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#D6AE55]/15">
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleActive("faculty", m.id, m.isActive)
                      }
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A6ADC0] hover:text-[#F5F3ED]"
                    >
                      {m.isActive ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      {m.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditFaculty(m)}
                        className="inline-flex items-center gap-1 rounded-sm border border-[#D6AE55]/30 px-2.5 py-1 font-mono text-[11px] text-[#D6AE55] hover:bg-[#D6AE55]/10"
                      >
                        <Edit3 className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            id: m.id,
                            name: m.name,
                            kind: "faculty",
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-sm border border-red-500/35 px-2.5 py-1 font-mono text-[11px] text-red-300 hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            : students.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-sm border p-5 bg-[#10182B] flex flex-col justify-between space-y-4 ${
                    m.isActive ? "border-[#D6AE55]/30" : "border-white/10 opacity-65"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {m.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.photoUrl}
                        alt={m.name}
                        className="h-14 w-14 rounded-sm object-cover border border-[#D6AE55]/35 shrink-0"
                      />
                    ) : (
                      <div className="h-14 w-14 rounded-sm border border-[#D6AE55]/35 bg-[#080D1B] flex items-center justify-center font-serif text-lg text-[#D6AE55] shrink-0">
                        {m.name
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((p) => p[0]?.toUpperCase())
                          .join("")}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-[#D6AE55]">
                          #{m.displayOrder}
                        </span>
                        <span
                          className={`font-mono text-[10px] uppercase ${
                            m.isActive ? "text-emerald-400" : "text-[#A6ADC0]"
                          }`}
                        >
                          {m.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-[#F5F3ED] truncate">
                        {m.name}
                      </h3>
                      {(m.course || m.year) && (
                        <p className="text-xs text-[#65B8FF]">
                          {[m.course, m.year].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>

                  {m.role && (
                    <p className="text-xs text-[#F5F3ED] border-t border-[#D6AE55]/15 pt-3">
                      <span className="font-mono text-[10px] text-[#D6AE55] uppercase block">
                        Responsibility
                      </span>
                      {m.role}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#D6AE55]/15">
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleActive("students", m.id, m.isActive)
                      }
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A6ADC0] hover:text-[#F5F3ED]"
                    >
                      {m.isActive ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      {m.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditStudent(m)}
                        className="inline-flex items-center gap-1 rounded-sm border border-[#D6AE55]/30 px-2.5 py-1 font-mono text-[11px] text-[#D6AE55] hover:bg-[#D6AE55]/10"
                      >
                        <Edit3 className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            id: m.id,
                            name: m.name,
                            kind: "students",
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-sm border border-red-500/35 px-2.5 py-1 font-mono text-[11px] text-red-300 hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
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
                {editingId ? "Edit" : "Add"}{" "}
                {tab === "faculty" ? "Faculty Member" : "Student Organizer"}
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
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                />
              </div>

              {tab === "faculty" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                      Designation
                    </label>
                    <input
                      type="text"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      placeholder="e.g., Professor & Head"
                      className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Department of Mathematics"
                      className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                      Course
                    </label>
                    <input
                      type="text"
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      placeholder="e.g., M.Sc. Mathematics"
                      className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                      Year
                    </label>
                    <input
                      type="text"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      placeholder="e.g., Second Year"
                      className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                  Event Role / Responsibility
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g., Convener / Quiz Coordinator"
                  className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-xs text-[#F5F3ED] uppercase">
                  Profile Photograph (Optional, max 2 MB)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer rounded-sm border border-[#D6AE55]/40 bg-[#080D1B] px-3.5 py-2 font-mono text-xs text-[#D6AE55] hover:bg-[#D6AE55]/10">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                  {photoUrl && (
                    <button
                      type="button"
                      onClick={() => setPhotoUrl("")}
                      className="font-mono text-xs text-red-300 hover:underline"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs text-[#F5F3ED] uppercase mb-1">
                  Short Bio (Optional)
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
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
                  disabled={saving || uploading}
                  className="rounded-sm bg-[#D6AE55] px-5 py-2 text-xs font-semibold text-[#080D1B] uppercase hover:bg-[#e2be6c] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Member"}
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
              Remove <span className="text-[#F5F3ED] font-medium">{deleteTarget.name}</span>{" "}
              from the organizing team?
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
