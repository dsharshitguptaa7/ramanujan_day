"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Award,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  History,
  Loader2,
  RotateCcw,
  Search,
  ShieldAlert,
  UserCheck,
  UserX,
  Users,
  XCircle,
} from "lucide-react";
import { COMPETITION_OPTIONS } from "@/types/event";

type AttendanceStatus = "NOT_MARKED" | "PRESENT" | "ABSENT";
type CertificateStatus = "NOT_RELEASED" | "RELEASED" | "REVOKED";
type ViewFilter =
  | "all"
  | "released"
  | "unreleased"
  | "pending_release"
  | "revoked";

interface CertificateRecord {
  id: string;
  registrationId: string;
  name: string;
  enrollmentNumber: string;
  course: string;
  year: string;
  competition: string;
  participationType: "INDIVIDUAL" | "TEAM";
  teamName: string | null;
  attendanceStatus: AttendanceStatus;
  attendanceMarkedAt: string | null;
  attendanceMarkedBy: string | null;
  certificateStatus: CertificateStatus;
  releasedAt: string | null;
  releasedBy: string | null;
  revokedAt: string | null;
  revokedBy: string | null;
  revocationReason: string | null;
}

interface CertificateStats {
  totalRegistered: number;
  presentCount: number;
  absentCount: number;
  notMarkedCount: number;
  releasedCount: number;
  pendingReleaseCount: number;
  revokedCount: number;
}

interface AuditLogEntry {
  id: string;
  action: string;
  previousAttendance: AttendanceStatus | null;
  newAttendance: AttendanceStatus | null;
  previousCertificateStatus: CertificateStatus | null;
  newCertificateStatus: CertificateStatus | null;
  reason: string | null;
  createdAt: string;
  admin: { id: string; name: string; email: string } | null;
  participation: {
    id: string;
    name: string;
    registrationId: string;
    competition: string;
  };
}

function attendanceBadge(status: AttendanceStatus) {
  if (status === "PRESENT") {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
        <CheckCircle2 className="h-3 w-3" />
        Present
      </span>
    );
  }
  if (status === "ABSENT") {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-rose-300">
        <XCircle className="h-3 w-3" />
        Absent
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-[#A6ADC0]/30 bg-[#080D1B]/60 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#A6ADC0]">
      <Clock className="h-3 w-3" />
      Attendance Not Marked
    </span>
  );
}

function certificateBadge(status: CertificateStatus) {
  if (status === "RELEASED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm border border-[#D6AE55]/50 bg-[#D6AE55]/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#D6AE55]">
        <Award className="h-3 w-3" />
        Certificate Released
      </span>
    );
  }
  if (status === "REVOKED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm border border-rose-500/50 bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-rose-300">
        <Ban className="h-3 w-3" />
        Certificate Revoked
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-[#A6ADC0]/25 bg-[#080D1B]/60 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#A6ADC0]">
      Certificate Not Released
    </span>
  );
}

export function AdminCertificatesClient() {
  const [activeTab, setActiveTab] = useState<"manage" | "audit">("manage");

  const [q, setQ] = useState("");
  const [competition, setCompetition] = useState("");
  const [attendanceFilter, setAttendanceFilter] = useState("");
  const [certificateFilter, setCertificateFilter] = useState("");
  const [viewFilter, setViewFilter] = useState<ViewFilter>("all");
  const [page, setPage] = useState(1);

  const [records, setRecords] = useState<CertificateRecord[]>([]);
  const [stats, setStats] = useState<CertificateStats>({
    totalRegistered: 0,
    presentCount: 0,
    absentCount: 0,
    notMarkedCount: 0,
    releasedCount: 0,
    pendingReleaseCount: 0,
    revokedCount: 0,
  });
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Confirmation dialogs
  const [releaseTarget, setReleaseTarget] = useState<CertificateRecord | null>(
    null
  );
  const [revokeTarget, setRevokeTarget] = useState<CertificateRecord | null>(
    null
  );
  const [revokeReason, setRevokeReason] = useState("");
  const [bulkConfirm, setBulkConfirm] = useState<{
    status: "PRESENT" | "ABSENT";
    count: number;
  } | null>(null);

  // Audit logs
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditQuery, setAuditQuery] = useState("");
  const [auditPage, setAuditPage] = useState(1);
  const [auditTotalPages, setAuditTotalPages] = useState(1);

  const buildRecordsParams = useCallback(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (competition) params.set("competition", competition);
    if (attendanceFilter) params.set("attendanceStatus", attendanceFilter);
    if (certificateFilter)
      params.set("certificateStatus", certificateFilter);
    params.set("view", viewFilter);
    params.set("page", String(page));
    params.set("pageSize", "15");
    return params.toString();
  }, [q, competition, attendanceFilter, certificateFilter, viewFilter, page]);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/certificates?${buildRecordsParams()}`,
        { cache: "no-store" }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          message: json.message || "Failed to load certificate records.",
        });
        return;
      }

      setStats(json.data.stats);
      setRecords(json.data.records);
      setTotalCount(json.data.pagination.totalCount);
      setTotalPages(json.data.pagination.totalPages);
      setSelectedIds(new Set());
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while loading certificate records.",
      });
    } finally {
      setLoading(false);
    }
  }, [buildRecordsParams]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/admin/certificates?${buildRecordsParams()}`, {
      cache: "no-store",
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (cancelled) return;
        if (!ok || !json.success) {
          setFeedback({
            type: "error",
            message: json.message || "Failed to load certificate records.",
          });
          return;
        }
        setStats(json.data.stats);
        setRecords(json.data.records);
        setTotalCount(json.data.pagination.totalCount);
        setTotalPages(json.data.pagination.totalPages);
        setSelectedIds(new Set());
      })
      .catch(() => {
        if (!cancelled) {
          setFeedback({
            type: "error",
            message: "Network error while loading certificate records.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [buildRecordsParams]);

  useEffect(() => {
    if (activeTab !== "audit") return;
    let cancelled = false;
    const params = new URLSearchParams();
    if (auditQuery.trim()) params.set("q", auditQuery.trim());
    params.set("page", String(auditPage));
    params.set("pageSize", "20");

    fetch(`/api/admin/certificates/audit?${params.toString()}`, {
      cache: "no-store",
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!cancelled && ok && json.success) {
          setAuditLogs(json.data.logs);
          setAuditTotalPages(json.data.pagination.totalPages);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAuditLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, auditQuery, auditPage]);

  const handleAttendanceUpdate = async (
    participationIds: string[],
    attendanceStatus: AttendanceStatus
  ) => {
    setFeedback(null);
    setBusyId(participationIds.length === 1 ? participationIds[0] : "bulk");
    try {
      const res = await fetch("/api/admin/certificates/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participationIds, attendanceStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          message: json.message || "Failed to update attendance.",
        });
        return;
      }
      setFeedback({ type: "success", message: json.message });
      await fetchRecords();
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while updating attendance.",
      });
    } finally {
      setBusyId(null);
      setBulkConfirm(null);
    }
  };

  const handleReleaseCertificate = async () => {
    if (!releaseTarget) return;
    setFeedback(null);
    setBusyId(releaseTarget.id);
    try {
      const res = await fetch("/api/admin/certificates/release", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participationId: releaseTarget.id }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          message: json.message || "Failed to release certificate.",
        });
        return;
      }
      setFeedback({ type: "success", message: json.message });
      setReleaseTarget(null);
      await fetchRecords();
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while releasing certificate.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRevokeCertificate = async () => {
    if (!revokeTarget) return;
    setFeedback(null);
    setBusyId(revokeTarget.id);
    try {
      const res = await fetch("/api/admin/certificates/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participationId: revokeTarget.id,
          reason: revokeReason,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          message: json.message || "Failed to revoke certificate.",
        });
        return;
      }
      setFeedback({ type: "success", message: json.message });
      setRevokeTarget(null);
      setRevokeReason("");
      await fetchRecords();
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while revoking certificate.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === records.length && records.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(records.map((r) => r.id)));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.22em] text-[#D6AE55] uppercase">
            Digital Certificate Control
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F3ED]">
            Certificate &amp; Attendance Management
          </h1>
          <p className="mt-1 text-xs text-[#A6ADC0]">
            Mark student attendance first. Only{" "}
            <span className="text-emerald-300 font-medium">PRESENT</span>{" "}
            participants can have their certificates explicitly released.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("manage")}
            className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === "manage"
                ? "bg-[#D6AE55] text-[#080D1B]"
                : "border border-[#D6AE55]/30 bg-[#10182B] text-[#A6ADC0] hover:text-[#F5F3ED]"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            Participants
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("audit")}
            className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === "audit"
                ? "bg-[#D6AE55] text-[#080D1B]"
                : "border border-[#D6AE55]/30 bg-[#10182B] text-[#A6ADC0] hover:text-[#F5F3ED]"
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Audit Log
          </button>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="rounded-sm border border-[#D6AE55]/35 bg-[#10182B] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#D6AE55]">
              Total
            </span>
            <Users className="h-3.5 w-3.5 text-[#D6AE55]" />
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold text-[#F5F3ED]">
            {stats.totalRegistered}
          </p>
        </div>

        <div className="rounded-sm border border-emerald-500/30 bg-[#10182B]/85 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
              Present
            </span>
            <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold text-[#F5F3ED]">
            {stats.presentCount}
          </p>
        </div>

        <div className="rounded-sm border border-rose-500/30 bg-[#10182B]/85 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-rose-400">
              Absent
            </span>
            <UserX className="h-3.5 w-3.5 text-rose-400" />
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold text-[#F5F3ED]">
            {stats.absentCount}
          </p>
        </div>

        <div className="rounded-sm border border-[#A6ADC0]/25 bg-[#10182B]/85 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A6ADC0]">
              Not Marked
            </span>
            <Clock className="h-3.5 w-3.5 text-[#A6ADC0]" />
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold text-[#F5F3ED]">
            {stats.notMarkedCount}
          </p>
        </div>

        <div className="rounded-sm border border-[#D6AE55]/45 bg-[#10182B] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#D6AE55]">
              Released
            </span>
            <Award className="h-3.5 w-3.5 text-[#D6AE55]" />
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold text-[#F5F3ED]">
            {stats.releasedCount}
          </p>
        </div>

        <div className="rounded-sm border border-[#65B8FF]/35 bg-[#10182B]/85 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#65B8FF]">
              Pending Release
            </span>
            <Clock className="h-3.5 w-3.5 text-[#65B8FF]" />
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold text-[#F5F3ED]">
            {stats.pendingReleaseCount}
          </p>
        </div>

        <div className="rounded-sm border border-rose-500/35 bg-[#10182B]/85 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-rose-300">
              Revoked
            </span>
            <Ban className="h-3.5 w-3.5 text-rose-300" />
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold text-[#F5F3ED]">
            {stats.revokedCount}
          </p>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="alert"
          className={`flex items-center justify-between gap-3 rounded-sm border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/10 text-rose-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="font-mono text-xs underline opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {activeTab === "manage" ? (
        <>
          {/* View Tabs & Filters */}
          <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-4 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: "All Participants" },
                  { id: "pending_release", label: "Pending Release (Present)" },
                  { id: "released", label: "Released Certificates" },
                  { id: "unreleased", label: "Unreleased" },
                  { id: "revoked", label: "Revoked" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setViewFilter(tab.id);
                    setPage(1);
                  }}
                  className={`rounded-sm px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    viewFilter === tab.id
                      ? "bg-[#D6AE55]/20 text-[#D6AE55] border border-[#D6AE55]/50"
                      : "bg-[#080D1B]/60 text-[#A6ADC0] border border-[#D6AE55]/15 hover:text-[#F5F3ED]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6ADC0]" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search name, Reg ID, enrollment..."
                  className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] pl-9 pr-3 py-2 text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/60 focus:border-[#D6AE55] focus:outline-none"
                />
              </div>

              <select
                value={competition}
                onChange={(e) => {
                  setCompetition(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by competition"
                className="rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
              >
                <option value="">All Competitions</option>
                {COMPETITION_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={attendanceFilter}
                onChange={(e) => {
                  setAttendanceFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by attendance status"
                className="rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
              >
                <option value="">All Attendance Statuses</option>
                <option value="NOT_MARKED">Attendance Not Marked</option>
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
              </select>

              <select
                value={certificateFilter}
                onChange={(e) => {
                  setCertificateFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by certificate status"
                className="rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
              >
                <option value="">All Certificate Statuses</option>
                <option value="NOT_RELEASED">Certificate Not Released</option>
                <option value="RELEASED">Certificate Released</option>
                <option value="REVOKED">Certificate Revoked</option>
              </select>
            </div>

            {/* Bulk Attendance Actions */}
            {selectedIds.size > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#D6AE55]/40 bg-[#080D1B]/80 px-4 py-2.5">
                <span className="font-mono text-xs text-[#D6AE55]">
                  {selectedIds.size} participant(s) selected
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() =>
                      setBulkConfirm({
                        status: "PRESENT",
                        count: selectedIds.size,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-sm border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Mark Selected Present
                  </button>
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() =>
                      setBulkConfirm({
                        status: "ABSENT",
                        count: selectedIds.size,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-sm border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 font-mono text-xs text-rose-200 hover:bg-rose-500/25 disabled:opacity-50"
                  >
                    <UserX className="h-3.5 w-3.5" />
                    Mark Selected Absent
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Participants Table */}
          <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#A6ADC0]">
                <Loader2 className="h-4 w-4 animate-spin text-[#D6AE55]" />
                Loading participant records...
              </div>
            ) : records.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#A6ADC0]">
                No participants match the current filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#D6AE55]/15 bg-[#080D1B]/70 font-mono text-[11px] uppercase tracking-wider text-[#A6ADC0]">
                    <tr>
                      <th className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={
                            records.length > 0 &&
                            selectedIds.size === records.length
                          }
                          onChange={toggleSelectAll}
                          aria-label="Select all visible participants"
                          className="h-4 w-4 accent-[#D6AE55]"
                        />
                      </th>
                      <th className="px-4 py-3">Student Name</th>
                      <th className="px-4 py-3">Registration ID</th>
                      <th className="px-4 py-3">Enrollment</th>
                      <th className="px-4 py-3">Course / Year</th>
                      <th className="px-4 py-3">Competition</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Attendance</th>
                      <th className="px-4 py-3">Certificate</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D6AE55]/10">
                    {records.map((row) => {
                      const isBusy = busyId === row.id;
                      const canRelease =
                        row.attendanceStatus === "PRESENT" &&
                        row.certificateStatus !== "RELEASED";
                      const isReleased = row.certificateStatus === "RELEASED";

                      return (
                        <tr
                          key={row.id}
                          className="hover:bg-[#080D1B]/40 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedIds.has(row.id)}
                              onChange={() => toggleSelectRow(row.id)}
                              aria-label={`Select ${row.name}`}
                              className="h-4 w-4 accent-[#D6AE55]"
                            />
                          </td>
                          <td className="px-4 py-3 font-medium text-[#F5F3ED]">
                            {row.name}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-[#D6AE55]">
                            {row.registrationId}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-[#A6ADC0]">
                            {row.enrollmentNumber}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#A6ADC0]">
                            <div>{row.course}</div>
                            <div className="font-mono text-[10px] opacity-80">
                              {row.year}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-[#65B8FF]">
                            {row.competition}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <span className="font-mono text-[11px] text-[#F5F3ED]">
                              {row.participationType}
                            </span>
                            {row.teamName && (
                              <div className="text-[11px] text-[#D6AE55]">
                                {row.teamName}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {attendanceBadge(row.attendanceStatus)}
                          </td>
                          <td className="px-4 py-3">
                            {certificateBadge(row.certificateStatus)}
                            {row.certificateStatus === "REVOKED" &&
                              row.revocationReason && (
                                <p className="mt-1 text-[10px] text-rose-300/80 max-w-[160px] truncate">
                                  {row.revocationReason}
                                </p>
                              )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              {!isReleased && (
                                <>
                                  <button
                                    type="button"
                                    disabled={
                                      isBusy ||
                                      row.attendanceStatus === "PRESENT"
                                    }
                                    onClick={() =>
                                      handleAttendanceUpdate(
                                        [row.id],
                                        "PRESENT"
                                      )
                                    }
                                    title="Mark Present"
                                    className="rounded-sm border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 font-mono text-[10px] text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-40"
                                  >
                                    Present
                                  </button>
                                  <button
                                    type="button"
                                    disabled={
                                      isBusy ||
                                      row.attendanceStatus === "ABSENT"
                                    }
                                    onClick={() =>
                                      handleAttendanceUpdate([row.id], "ABSENT")
                                    }
                                    title="Mark Absent"
                                    className="rounded-sm border border-rose-500/40 bg-rose-500/10 px-2 py-1 font-mono text-[10px] text-rose-300 hover:bg-rose-500/20 disabled:opacity-40"
                                  >
                                    Absent
                                  </button>
                                  {row.attendanceStatus !== "NOT_MARKED" && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleAttendanceUpdate(
                                          [row.id],
                                          "NOT_MARKED"
                                        )
                                      }
                                      title="Reset Attendance to Not Marked"
                                      className="rounded-sm border border-[#A6ADC0]/30 p-1 text-[#A6ADC0] hover:text-[#F5F3ED]"
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                    </button>
                                  )}
                                </>
                              )}

                              {canRelease && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setReleaseTarget(row)}
                                  className="inline-flex items-center gap-1 rounded-sm bg-[#D6AE55] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-[#080D1B] hover:bg-[#e3be6d] disabled:opacity-50"
                                >
                                  <Award className="h-3 w-3" />
                                  Release Certificate
                                </button>
                              )}

                              {isReleased && (
                                <>
                                  <a
                                    href={`/api/admin/certificates/${encodeURIComponent(
                                      row.id
                                    )}/preview`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-sm border border-[#65B8FF]/40 bg-[#65B8FF]/10 px-2 py-1 font-mono text-[10px] text-[#65B8FF] hover:bg-[#65B8FF]/20"
                                  >
                                    <Eye className="h-3 w-3" />
                                    PDF
                                  </a>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => {
                                      setRevokeTarget(row);
                                      setRevokeReason("");
                                    }}
                                    className="inline-flex items-center gap-1 rounded-sm border border-rose-500/40 bg-rose-500/10 px-2 py-1 font-mono text-[10px] text-rose-300 hover:bg-rose-500/20"
                                  >
                                    <Ban className="h-3 w-3" />
                                    Revoke
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#D6AE55]/15 px-5 py-3 text-xs text-[#A6ADC0]">
              <span className="font-mono">
                Showing page {page} of {totalPages} ({totalCount} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-sm border border-[#D6AE55]/30 px-2.5 py-1 hover:bg-[#080D1B] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-sm border border-[#D6AE55]/30 px-2.5 py-1 hover:bg-[#080D1B] disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Audit Log Tab */
        <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#D6AE55]/15 px-5 py-4">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#D6AE55]" />
              <h2 className="font-serif text-xl font-semibold text-[#F5F3ED]">
                Certificate &amp; Attendance Audit Trail
              </h2>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6ADC0]" />
              <input
                type="text"
                value={auditQuery}
                onChange={(e) => {
                  setAuditQuery(e.target.value);
                  setAuditPage(1);
                }}
                placeholder="Filter by student or Reg ID..."
                className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] pl-9 pr-3 py-1.5 text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/60 focus:border-[#D6AE55] focus:outline-none"
              />
            </div>
          </div>

          {auditLoading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#A6ADC0]">
              <Loader2 className="h-4 w-4 animate-spin text-[#D6AE55]" />
              Loading audit trail...
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#A6ADC0]">
              No audit log entries recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#D6AE55]/15 bg-[#080D1B]/70 font-mono text-[11px] uppercase tracking-wider text-[#A6ADC0]">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Participant</th>
                    <th className="px-4 py-3">Reg. ID</th>
                    <th className="px-4 py-3">Admin</th>
                    <th className="px-4 py-3">Reason / Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D6AE55]/10">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#080D1B]/40">
                      <td className="px-4 py-3 font-mono text-xs text-[#A6ADC0] whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Kolkata",
                        })}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#D6AE55]">
                        {log.action.replace(/_/g, " ")}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#F5F3ED]">
                        {log.participation.name}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#65B8FF]">
                        {log.participation.registrationId}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#A6ADC0]">
                        {log.admin?.name ?? "System"}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#A6ADC0]">
                        {log.reason ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#D6AE55]/15 px-5 py-3 text-xs text-[#A6ADC0]">
            <span className="font-mono">
              Page {auditPage} of {auditTotalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={auditPage <= 1}
                onClick={() => setAuditPage((p) => Math.max(1, p - 1))}
                className="rounded-sm border border-[#D6AE55]/30 px-2.5 py-1 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={auditPage >= auditTotalPages}
                onClick={() =>
                  setAuditPage((p) => Math.min(auditTotalPages, p + 1))
                }
                className="rounded-sm border border-[#D6AE55]/30 px-2.5 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Release Confirmation Dialog */}
      {releaseTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-md rounded-sm border border-[#D6AE55]/45 bg-[#10182B] p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-[#D6AE55]">
              <Award className="h-5 w-5" />
              <h2 className="font-serif text-xl font-semibold text-[#F5F3ED]">
                Confirm Certificate Release
              </h2>
            </div>
            <p className="text-sm text-[#A6ADC0]">
              You are about to generate and release the official participation
              certificate for:
            </p>
            <div className="rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] p-4 space-y-1 text-sm">
              <p className="font-semibold text-[#F5F3ED]">
                {releaseTarget.name}
              </p>
              <p className="font-mono text-xs text-[#D6AE55]">
                {releaseTarget.registrationId}
              </p>
              <p className="text-xs text-[#65B8FF]">
                {releaseTarget.competition}
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => setReleaseTarget(null)}
                className="rounded-sm border border-[#A6ADC0]/30 px-4 py-2 text-xs font-medium text-[#A6ADC0] hover:text-[#F5F3ED]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId !== null}
                onClick={handleReleaseCertificate}
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#D6AE55] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#080D1B] hover:bg-[#e3be6d] disabled:opacity-60"
              >
                {busyId === releaseTarget.id ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Generating PDF...
                  </>
                ) : (
                  "Confirm & Release"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Confirmation Dialog */}
      {revokeTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-md rounded-sm border border-rose-500/45 bg-[#10182B] p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-rose-400">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="font-serif text-xl font-semibold text-[#F5F3ED]">
                Revoke Released Certificate
              </h2>
            </div>
            <p className="text-sm text-[#A6ADC0]">
              Revoking will immediately block downloads and mark{" "}
              <span className="font-mono text-[#D6AE55]">
                {revokeTarget.registrationId}
              </span>{" "}
              ({revokeTarget.name}) as{" "}
              <span className="text-rose-300 font-semibold">REVOKED</span> on
              the public verification portal.
            </p>
            <div>
              <label
                htmlFor="revoke-reason"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#A6ADC0] mb-1.5"
              >
                Reason for Revocation (Required)
              </label>
              <textarea
                id="revoke-reason"
                rows={3}
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                placeholder="e.g., Incorrect attendance entry or disciplinary disqualification"
                className="w-full rounded-sm border border-rose-500/35 bg-[#080D1B] p-2.5 text-sm text-[#F5F3ED] focus:border-rose-400 focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => setRevokeTarget(null)}
                className="rounded-sm border border-[#A6ADC0]/30 px-4 py-2 text-xs font-medium text-[#A6ADC0] hover:text-[#F5F3ED]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId !== null || revokeReason.trim().length < 3}
                onClick={handleRevokeCertificate}
                className="inline-flex items-center gap-1.5 rounded-sm bg-rose-600 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-rose-500 disabled:opacity-50"
              >
                {busyId === revokeTarget.id ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Revoking...
                  </>
                ) : (
                  "Confirm Revoke"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Attendance Confirmation Dialog */}
      {bulkConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-md rounded-sm border border-[#D6AE55]/45 bg-[#10182B] p-6 space-y-4 shadow-2xl">
            <h2 className="font-serif text-xl font-semibold text-[#F5F3ED]">
              Confirm Bulk Attendance Update
            </h2>
            <p className="text-sm text-[#A6ADC0]">
              Mark <span className="text-[#F5F3ED] font-semibold">{bulkConfirm.count}</span>{" "}
              selected participant(s) as{" "}
              <span className="font-mono text-[#D6AE55]">
                {bulkConfirm.status}
              </span>
              ? This action will be recorded in the audit log. Certificates will
              not be released automatically.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => setBulkConfirm(null)}
                className="rounded-sm border border-[#A6ADC0]/30 px-4 py-2 text-xs text-[#A6ADC0]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() =>
                  handleAttendanceUpdate(
                    Array.from(selectedIds),
                    bulkConfirm.status
                  )
                }
                className="rounded-sm bg-[#D6AE55] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#080D1B]"
              >
                Confirm Bulk Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
